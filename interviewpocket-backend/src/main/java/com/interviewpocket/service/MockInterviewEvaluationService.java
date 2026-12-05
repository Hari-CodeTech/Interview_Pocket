package com.interviewpocket.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewpocket.dto.mockinterview.MockInterviewAnalyticsDto;
import com.interviewpocket.dto.mockinterview.MockInterviewFeedbackDto;
import com.interviewpocket.dto.mockinterview.MockInterviewReportDto;
import com.interviewpocket.dto.mockinterview.OllamaStatusDto;
import com.interviewpocket.model.*;
import com.interviewpocket.rag.RagEmbeddingService;
import com.interviewpocket.rag.RagVectorStoreService;
import com.interviewpocket.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class MockInterviewEvaluationService {

    private static final Logger logger = LoggerFactory.getLogger(MockInterviewEvaluationService.class);

    private static final String AI_DISCLAIMER =
            "Technical dimensions measure concept accuracy, relevance, and problem-solving in your responses. "
            + "Communication clarity evaluates response structure, precision, and coherence. "
            + "InterviewPocket never claims to measure personality, confidence, or facial expressions.";

    private static final String RUBRIC_DISCLAIMER =
            "Generated via Reference Rubric Analysis because local Ollama AI was offline at evaluation time. "
            + "Technical scores reflect semantic and key-concept overlap against InterviewPocket's verified MySQL reference answers; "
            + "communication clarity reflects structural completeness and clarity. Facial expressions and personality are never measured.";

    private final MockInterviewRepository mockInterviewRepository;
    private final MockInterviewQuestionRepository questionRepository;
    private final MockInterviewAnswerRepository answerRepository;
    private final MockInterviewEvaluationRepository evaluationRepository;
    private final MockInterviewFeedbackRepository feedbackRepository;
    private final TopicRepository topicRepository;
    private final OllamaService ollamaService;
    private final RagVectorStoreService ragVectorStoreService;
    private final RagEmbeddingService ragEmbeddingService;
    private final ObjectMapper objectMapper;
    private final TransactionTemplate transactionTemplate;
    private final ConcurrentHashMap<Long, Object> reportGenerationLocks = new ConcurrentHashMap<>();

    public MockInterviewEvaluationService(
            MockInterviewRepository mockInterviewRepository,
            MockInterviewQuestionRepository questionRepository,
            MockInterviewAnswerRepository answerRepository,
            MockInterviewEvaluationRepository evaluationRepository,
            MockInterviewFeedbackRepository feedbackRepository,
            TopicRepository topicRepository,
            OllamaService ollamaService,
            RagVectorStoreService ragVectorStoreService,
            RagEmbeddingService ragEmbeddingService,
            ObjectMapper objectMapper,
            TransactionTemplate transactionTemplate) {
        this.mockInterviewRepository = mockInterviewRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.evaluationRepository = evaluationRepository;
        this.feedbackRepository = feedbackRepository;
        this.topicRepository = topicRepository;
        this.ollamaService = ollamaService;
        this.ragVectorStoreService = ragVectorStoreService;
        this.ragEmbeddingService = ragEmbeddingService;
        this.objectMapper = objectMapper;
        this.transactionTemplate = transactionTemplate;
    }

    /**
     * Generates (or returns existing) comprehensive evaluation report persisted in MySQL.
     * Synchronized per interview ID and executes Ollama inference outside DB transactions to prevent
     * duplicate insert races from concurrent React requests (e.g., StrictMode double-mount).
     */
    public MockInterviewReportDto generateOrGetReport(User user, Long interviewId, boolean forceRegenerate) {
        Object lock = reportGenerationLocks.computeIfAbsent(interviewId, id -> new Object());
        synchronized (lock) {
            try {
                // Phase 1: Short transaction - verify access, finalize status, check for existing persisted evaluation
                Object[] prepared = transactionTemplate.execute(status -> {
                    MockInterview interview = mockInterviewRepository.findByIdAndUser(interviewId, user)
                            .orElseThrow(() -> new NoSuchElementException("Mock interview session not found or access denied."));

                    if ("IN_PROGRESS".equalsIgnoreCase(interview.getStatus()) || "PAUSED".equalsIgnoreCase(interview.getStatus())) {
                        interview.setStatus("COMPLETED");
                        if (interview.getEndedAt() == null) {
                            interview.setEndedAt(LocalDateTime.now());
                        }
                        mockInterviewRepository.save(interview);
                    }

                    Optional<MockInterviewEvaluation> existingOpt = evaluationRepository.findByMockInterview(interview);
                    if (existingOpt.isPresent() && !forceRegenerate) {
                        return new Object[]{mapEvaluationToReport(interview, existingOpt.get()), null, null, null};
                    }

                    List<MockInterviewQuestion> questions = questionRepository.findByMockInterviewOrderByQuestionOrderAsc(interview);
                    List<MockInterviewAnswer> answers = answerRepository.findByMockInterview(interview);
                    // Touch lazy question references on answers before leaving transaction
                    for (MockInterviewAnswer a : answers) {
                        if (a.getQuestion() != null) a.getQuestion().getId();
                    }
                    return new Object[]{null, interview, questions, answers};
                });

                if (prepared != null && prepared[0] instanceof MockInterviewReportDto cachedReport) {
                    return cachedReport;
                }

                @SuppressWarnings("unchecked")
                MockInterview snapshotInterview = (MockInterview) prepared[1];
                @SuppressWarnings("unchecked")
                List<MockInterviewQuestion> snapshotQuestions = (List<MockInterviewQuestion>) prepared[2];
                @SuppressWarnings("unchecked")
                List<MockInterviewAnswer> snapshotAnswers = (List<MockInterviewAnswer>) prepared[3];

                // Phase 2: Run Ollama inference OUTSIDE any database transaction
                OllamaService.ComprehensiveEvaluationResult aiRes = null;
                OllamaStatusDto ollamaStatus = ollamaService.checkOllamaStatus();
                if (Boolean.TRUE.equals(ollamaStatus.getOnline()) && Boolean.TRUE.equals(ollamaStatus.getHardwareReady())) {
                    try {
                        String modelToUse = snapshotInterview.getAiModelName() != null
                                ? snapshotInterview.getAiModelName()
                                : ollamaService.resolveActiveModel(null, ollamaStatus);
                        RagVectorStoreService.RagContextResult ragRes = ragVectorStoreService.retrieveGroundedMockInterviewContext(
                                snapshotInterview.getTechnology(),
                                snapshotInterview.getTechnology() + " " + snapshotInterview.getJobRole(),
                                3
                        );
                        aiRes = ollamaService.generateComprehensiveEvaluation(
                                snapshotInterview, snapshotQuestions, snapshotAnswers, ragRes.getContextText(), modelToUse);
                    } catch (Exception ex) {
                        logger.warn("Ollama final evaluation failed for interview {}: {}", interviewId, ex.getMessage());
                    }
                }

                final OllamaService.ComprehensiveEvaluationResult finalAiRes = aiRes;

                // Phase 3: Short write transaction with duplicate guard
                try {
                    return transactionTemplate.execute(status -> {
                        MockInterview interview = mockInterviewRepository.findByIdAndUser(interviewId, user)
                                .orElseThrow(() -> new NoSuchElementException("Mock interview session not found or access denied."));

                        Optional<MockInterviewEvaluation> raceCheck = evaluationRepository.findByMockInterview(interview);
                        if (raceCheck.isPresent()) {
                            if (!forceRegenerate) {
                                return mapEvaluationToReport(interview, raceCheck.get());
                            }
                            MockInterviewEvaluation old = raceCheck.get();
                            interview.setEvaluation(null);
                            mockInterviewRepository.saveAndFlush(interview);
                            evaluationRepository.delete(old);
                            evaluationRepository.flush();
                        }

                        List<MockInterviewQuestion> questions = questionRepository.findByMockInterviewOrderByQuestionOrderAsc(interview);
                        List<MockInterviewAnswer> answers = answerRepository.findByMockInterview(interview);

                        MockInterviewEvaluation evaluation = finalAiRes != null
                                ? buildEvaluationFromOllama(interview, questions, answers, finalAiRes)
                                : buildReferenceRubricEvaluation(interview, questions, answers);

                        MockInterviewEvaluation savedEval = evaluationRepository.saveAndFlush(evaluation);
                        interview.setOverallScore(savedEval.getOverallScore());
                        interview.setEvaluationSummary(savedEval.getSummary());
                        interview.setEvaluation(savedEval);
                        mockInterviewRepository.save(interview);

                        return mapEvaluationToReport(interview, savedEval);
                    });
                } catch (DataIntegrityViolationException dupEx) {
                    logger.warn("Concurrent evaluation insert detected for interview {}; returning persisted report.", interviewId);
                    return transactionTemplate.execute(status -> {
                        MockInterview interview = mockInterviewRepository.findByIdAndUser(interviewId, user)
                                .orElseThrow(() -> new NoSuchElementException("Mock interview session not found or access denied."));
                        MockInterviewEvaluation existing = evaluationRepository.findByMockInterview(interview)
                                .orElseThrow(() -> dupEx);
                        return mapEvaluationToReport(interview, existing);
                    });
                }
            } finally {
                reportGenerationLocks.remove(interviewId, lock);
            }
        }
    }

    private MockInterviewEvaluation buildEvaluationFromOllama(
            MockInterview interview,
            List<MockInterviewQuestion> questions,
            List<MockInterviewAnswer> answers,
            OllamaService.ComprehensiveEvaluationResult aiRes) {

        MockInterviewEvaluation eval = new MockInterviewEvaluation();
        eval.setMockInterview(interview);
        eval.setEvaluationMode("OLLAMA_AI");
        eval.setOverallScore(aiRes.getOverallScore());
        eval.setTechnicalKnowledgeScore(aiRes.getTechnicalKnowledgeScore());
        eval.setConceptClarityScore(aiRes.getConceptClarityScore());
        eval.setAnswerRelevanceScore(aiRes.getAnswerRelevanceScore());
        eval.setProblemSolvingScore(aiRes.getProblemSolvingScore());
        eval.setCommunicationClarityScore(aiRes.getCommunicationClarityScore());
        eval.setSummary(aiRes.getSummary());
        eval.setKeyStrengths(toJson(aiRes.getKeyStrengths()));
        eval.setAreasForImprovement(toJson(aiRes.getAreasForImprovement()));
        eval.setRecommendedRevisionTopics(toJson(aiRes.getRecommendedRevisionTopics()));

        Map<Long, MockInterviewAnswer> ansMap = answers.stream()
                .collect(Collectors.toMap(a -> a.getQuestion().getId(), a -> a, (a, b) -> a));

        Map<Integer, OllamaService.QuestionFeedbackItem> fbByOrder = new HashMap<>();
        if (aiRes.getQuestionFeedbacks() != null) {
            for (OllamaService.QuestionFeedbackItem item : aiRes.getQuestionFeedbacks()) {
                fbByOrder.put(item.getQuestionOrder(), item);
            }
        }

        List<MockInterviewFeedback> feedbacks = new ArrayList<>();
        for (MockInterviewQuestion q : questions) {
            MockInterviewAnswer ans = ansMap.get(q.getId());
            OllamaService.QuestionFeedbackItem aiFb = fbByOrder.get(q.getQuestionOrder());

            MockInterviewFeedback fb = new MockInterviewFeedback();
            fb.setEvaluation(eval);
            fb.setQuestionType(q.getQuestionType());
            fb.setQuestionText(q.getQuestionText());
            fb.setStudentAnswer(ans != null ? ans.getStudentAnswerText() : "[Not Answered]");

            if (ans == null) {
                fb.setEvaluationStatus("INCOMPLETE");
                fb.setCritique("No answer was recorded for this question.");
                fb.setSuggestedImprovedAnswer(resolveReferenceAnswer(q, aiFb != null ? aiFb.getSuggestedImprovedAnswer() : null));
                fb.setCommunicationNote("Question skipped or time expired before response.");
            } else if (aiFb != null) {
                fb.setEvaluationStatus(aiFb.getEvaluationStatus());
                fb.setCritique(aiFb.getCritique());
                fb.setSuggestedImprovedAnswer(resolveReferenceAnswer(q, aiFb.getSuggestedImprovedAnswer()));
                fb.setCommunicationNote(aiFb.getCommunicationNote());
            } else {
                fb.setEvaluationStatus("PARTIALLY_CORRECT");
                fb.setCritique(ans.getFeedback() != null ? ans.getFeedback() : "Response recorded.");
                fb.setSuggestedImprovedAnswer(resolveReferenceAnswer(q, null));
                fb.setCommunicationNote("Keep technical definitions precise and provide concrete examples.");
            }
            feedbacks.add(fb);
        }

        eval.setFeedbacks(feedbacks);
        return eval;
    }

    /**
     * Transparent, non-fake deterministic assessment against verified MySQL reference answers when Ollama is offline.
     */
    private MockInterviewEvaluation buildReferenceRubricEvaluation(
            MockInterview interview,
            List<MockInterviewQuestion> questions,
            List<MockInterviewAnswer> answers) {

        Map<Long, MockInterviewAnswer> ansMap = answers.stream()
                .collect(Collectors.toMap(a -> a.getQuestion().getId(), a -> a, (a, b) -> a));

        MockInterviewEvaluation eval = new MockInterviewEvaluation();
        eval.setMockInterview(interview);
        eval.setEvaluationMode("REFERENCE_RUBRIC");

        List<Integer> techScores = new ArrayList<>();
        List<Integer> clarityScores = new ArrayList<>();
        List<Integer> relevanceScores = new ArrayList<>();
        List<Integer> commScores = new ArrayList<>();
        List<String> strengths = new ArrayList<>();
        List<String> improvements = new ArrayList<>();
        List<String> revisionTopicTitles = new ArrayList<>();

        List<MockInterviewFeedback> feedbacks = new ArrayList<>();

        for (MockInterviewQuestion q : questions) {
            MockInterviewAnswer ans = ansMap.get(q.getId());
            String referenceText = resolveReferenceAnswer(q, null);

            MockInterviewFeedback fb = new MockInterviewFeedback();
            fb.setEvaluation(eval);
            fb.setQuestionType(q.getQuestionType());
            fb.setQuestionText(q.getQuestionText());
            fb.setSuggestedImprovedAnswer(referenceText);

            if (ans == null || ans.getStudentAnswerText() == null || ans.getStudentAnswerText().isBlank()) {
                fb.setStudentAnswer("[Not Answered]");
                fb.setEvaluationStatus("INCOMPLETE");
                fb.setCritique("No response was submitted for this question.");
                fb.setCommunicationNote("Skipped / unanswered.");
                techScores.add(0);
                clarityScores.add(0);
                relevanceScores.add(0);
                commScores.add(0);
                revisionTopicTitles.add(extractTopicHint(q));
            } else {
                String studentAns = ans.getStudentAnswerText().trim();
                fb.setStudentAnswer(studentAns);

                int wordCount = studentAns.split("\\s+").length;
                double semanticSim = 0.45;
                if (referenceText != null && !referenceText.isBlank()) {
                    double[] vStudent = ragEmbeddingService.computeDeterministicDenseVector(studentAns);
                    double[] vRef = ragEmbeddingService.computeDeterministicDenseVector(referenceText);
                    semanticSim = ragEmbeddingService.cosineSimilarity(vStudent, vRef);
                }

                // If Ollama scored this answer live earlier during the session, preserve those real scores
                int techScore = ans.getTechnicalAccuracyScore() != null
                        ? ans.getTechnicalAccuracyScore()
                        : Math.max(20, Math.min(92, (int) Math.round(semanticSim * 115 + (wordCount >= 18 ? 18 : wordCount))));
                int relScore = ans.getRelevanceScore() != null
                        ? ans.getRelevanceScore()
                        : Math.max(25, Math.min(95, (int) Math.round(semanticSim * 120 + 12)));
                int clarityScore = ans.getCompletenessScore() != null
                        ? ans.getCompletenessScore()
                        : Math.max(20, Math.min(90, wordCount >= 25 ? techScore : (int) Math.round(techScore * 0.8)));

                // Communication score strictly evaluates written/transcribed structure & word depth
                int commScore;
                String commNote;
                if (wordCount >= 35) {
                    commScore = 82;
                    commNote = String.format("Well-elaborated response (%d words) with clear explanation depth.", wordCount);
                } else if (wordCount >= 15) {
                    commScore = 68;
                    commNote = String.format("Concise response (%d words); adding a concrete code or architecture example improves clarity.", wordCount);
                } else {
                    commScore = 42;
                    commNote = String.format("Very brief response (%d words); expand with definitions, internal mechanism, and trade-offs.", wordCount);
                }

                techScores.add(techScore);
                relevanceScores.add(relScore);
                clarityScores.add(clarityScore);
                commScores.add(commScore);

                String status;
                String critique;
                if (techScore >= 72) {
                    status = "CORRECT";
                    critique = "Strong alignment with core technical concepts in the verified reference answer.";
                    strengths.add("Solid grasp demonstrated on: " + truncate(q.getQuestionText(), 65));
                } else if (techScore >= 48) {
                    status = "PARTIALLY_CORRECT";
                    critique = "Covers foundational idea, but misses deeper internal mechanics or edge cases shown in the reference answer.";
                    improvements.add("Deepen internal working details for: " + truncate(q.getQuestionText(), 65));
                    revisionTopicTitles.add(extractTopicHint(q));
                } else {
                    status = wordCount < 8 ? "INCOMPLETE" : "INCORRECT";
                    critique = "Response diverges from or lacks essential concepts covered in the verified reference answer.";
                    improvements.add("Revise fundamentals for: " + truncate(q.getQuestionText(), 65));
                    revisionTopicTitles.add(extractTopicHint(q));
                }

                fb.setEvaluationStatus(status);
                fb.setCritique(ans.getFeedback() != null ? ans.getFeedback() : critique);
                fb.setCommunicationNote(commNote);
            }
            feedbacks.add(fb);
        }

        int avgTech = avg(techScores);
        int avgClarity = avg(clarityScores);
        int avgRel = avg(relevanceScores);
        int avgComm = avg(commScores);
        int avgProblem = (int) Math.round((avgTech * 0.6) + (avgClarity * 0.4));
        int overall = (int) Math.round((avgTech * 0.35) + (avgClarity * 0.25) + (avgRel * 0.20) + (avgProblem * 0.10) + (avgComm * 0.10));

        if (strengths.isEmpty() && !answers.isEmpty()) {
            strengths.add("Completed " + answers.size() + " of " + questions.size() + " interview questions within the session window.");
        }
        if (improvements.isEmpty()) {
            improvements.add("Review edge cases and internal runtime trade-offs to reach senior-level precision.");
        }

        eval.setTechnicalKnowledgeScore(avgTech);
        eval.setConceptClarityScore(avgClarity);
        eval.setAnswerRelevanceScore(avgRel);
        eval.setProblemSolvingScore(avgProblem);
        eval.setCommunicationClarityScore(avgComm);
        eval.setOverallScore(overall);
        eval.setSummary(String.format(
                "Evaluated %d/%d questions via verified MySQL reference rubric (Technical Knowledge: %d%%, Communication Clarity: %d%%). Connect local Ollama to enable AI-narrated conversational follow-up grading.",
                answers.size(), questions.size(), avgTech, avgComm));
        eval.setKeyStrengths(toJson(strengths.stream().distinct().limit(5).toList()));
        eval.setAreasForImprovement(toJson(improvements.stream().distinct().limit(5).toList()));
        eval.setRecommendedRevisionTopics(toJson(revisionTopicTitles.stream().filter(s -> !s.isBlank()).distinct().limit(5).toList()));
        eval.setFeedbacks(feedbacks);

        return eval;
    }

    private MockInterviewReportDto mapEvaluationToReport(MockInterview interview, MockInterviewEvaluation eval) {
        MockInterviewReportDto dto = new MockInterviewReportDto();
        dto.setInterviewId(interview.getId());
        dto.setEvaluationId(eval.getId());
        dto.setJobRole(interview.getJobRole());
        dto.setExperienceLevel(interview.getExperienceLevel());
        dto.setInterviewType(interview.getInterviewType());
        dto.setDifficulty(interview.getDifficulty());
        dto.setTechnology(interview.getTechnology());
        dto.setDurationMinutes(interview.getDurationMinutes());
        dto.setStatus(interview.getStatus());
        dto.setAiEngineMode(interview.getAiEngineMode());
        dto.setAiModelName(interview.getAiModelName());
        dto.setEvaluationMode(eval.getEvaluationMode());
        dto.setEvaluationDisclaimer("OLLAMA_AI".equals(eval.getEvaluationMode()) ? AI_DISCLAIMER : RUBRIC_DISCLAIMER);
        dto.setStartedAt(interview.getStartedAt());
        dto.setEndedAt(interview.getEndedAt());
        dto.setEvaluatedAt(eval.getCreatedAt());

        dto.setOverallScore(eval.getOverallScore());
        dto.setTechnicalKnowledgeScore(eval.getTechnicalKnowledgeScore());
        dto.setConceptClarityScore(eval.getConceptClarityScore());
        dto.setAnswerRelevanceScore(eval.getAnswerRelevanceScore());
        dto.setProblemSolvingScore(eval.getProblemSolvingScore());
        dto.setCommunicationClarityScore(eval.getCommunicationClarityScore());
        dto.setSummary(eval.getSummary());

        dto.setKeyStrengths(fromJsonList(eval.getKeyStrengths()));
        dto.setAreasForImprovement(fromJsonList(eval.getAreasForImprovement()));

        List<String> rawTopicHints = fromJsonList(eval.getRecommendedRevisionTopics());
        dto.setRecommendedRevisionTopics(matchTopicsInDatabase(interview.getTechnology(), rawTopicHints));

        List<MockInterviewFeedback> feedbacks = feedbackRepository.findByEvaluation(eval);
        List<MockInterviewFeedbackDto> fbDtos = new ArrayList<>();
        int correct = 0, partial = 0, incomplete = 0, incorrect = 0;

        for (MockInterviewFeedback fb : feedbacks) {
            MockInterviewFeedbackDto fbDto = new MockInterviewFeedbackDto();
            fbDto.setId(fb.getId());
            fbDto.setQuestionType(fb.getQuestionType());
            fbDto.setQuestionText(fb.getQuestionText());
            fbDto.setStudentAnswer(fb.getStudentAnswer());
            fbDto.setEvaluationStatus(fb.getEvaluationStatus());
            fbDto.setCritique(fb.getCritique());
            fbDto.setSuggestedImprovedAnswer(fb.getSuggestedImprovedAnswer());
            fbDto.setCommunicationNote(fb.getCommunicationNote());
            fbDtos.add(fbDto);

            switch (fb.getEvaluationStatus()) {
                case "CORRECT" -> correct++;
                case "PARTIALLY_CORRECT" -> partial++;
                case "INCOMPLETE" -> incomplete++;
                case "INCORRECT" -> incorrect++;
                default -> partial++;
            }
        }

        List<MockInterviewAnswer> answers = answerRepository.findByMockInterview(interview);
        dto.setFeedbacks(fbDtos);
        dto.setTotalQuestions(fbDtos.size());
        dto.setAnsweredQuestions(answers.size());
        dto.setCorrectCount(correct);
        dto.setPartiallyCorrectCount(partial);
        dto.setIncompleteCount(incomplete);
        dto.setIncorrectCount(incorrect);

        return dto;
    }

    private List<MockInterviewReportDto.RevisionTopicDto> matchTopicsInDatabase(String technology, List<String> hints) {
        String tech = technology != null ? technology.toLowerCase(Locale.ROOT) : "core java";
        Long subjectId = 1L;
        String subjectSlug = "core-java";
        if (tech.contains("react")) {
            subjectId = 3L;
            subjectSlug = "react";
        } else if (tech.contains("mysql") || tech.contains("sql")) {
            subjectId = 5L;
            subjectSlug = "mysql";
        } else if (tech.contains("advanced java") || tech.contains("spring") || tech.contains("hibernate")
                || tech.contains("jdbc") || tech.contains("servlet") || tech.contains("jsp")) {
            subjectId = 4L;
            subjectSlug = "advanced-java";
        } else if (tech.contains("html") || tech.contains("css") || tech.contains("javascript")
                || tech.contains("frontend")) {
            subjectId = 2L;
            subjectSlug = "frontend";
        }

        List<Topic> dbTopics = topicRepository.findBySubjectIdOrderByDisplayOrderAsc(subjectId);
        List<MockInterviewReportDto.RevisionTopicDto> matched = new ArrayList<>();
        Set<String> seenSlugs = new HashSet<>();

        for (String hint : hints) {
            if (hint == null || hint.isBlank()) continue;
            String hintLower = hint.toLowerCase(Locale.ROOT);
            Topic bestMatch = null;
            int bestScore = 0;

            for (Topic t : dbTopics) {
                String titleLower = t.getTitle().toLowerCase(Locale.ROOT);
                int hits = 0;
                for (String token : hintLower.split("\\s+")) {
                    if (token.length() >= 4 && titleLower.contains(token)) {
                        hits++;
                    }
                }
                if (hits > bestScore) {
                    bestScore = hits;
                    bestMatch = t;
                }
            }

            if (bestMatch != null && seenSlugs.add(bestMatch.getSlug())) {
                matched.add(new MockInterviewReportDto.RevisionTopicDto(bestMatch.getTitle(), subjectSlug, bestMatch.getSlug()));
            } else {
                matched.add(new MockInterviewReportDto.RevisionTopicDto(hint, null, null));
            }
        }
        return matched;
    }

    private String resolveReferenceAnswer(MockInterviewQuestion q, String preferred) {
        if (preferred != null && !preferred.isBlank()) {
            return preferred;
        }
        if (q.getSourceQuestion() != null) {
            if (q.getSourceQuestion().getInterviewAnswer() != null && !q.getSourceQuestion().getInterviewAnswer().isBlank()) {
                return q.getSourceQuestion().getInterviewAnswer();
            }
            if (q.getSourceQuestion().getSimpleAnswer() != null && !q.getSourceQuestion().getSimpleAnswer().isBlank()) {
                return q.getSourceQuestion().getSimpleAnswer();
            }
        }
        if (q.getExpectedKeyPoints() != null && !q.getExpectedKeyPoints().isBlank()) {
            return q.getExpectedKeyPoints();
        }
        return "Structure your response around core definition, internal mechanism, code behavior, and real-world trade-offs.";
    }

    private String extractTopicHint(MockInterviewQuestion q) {
        if (q.getSourceQuestion() != null && q.getSourceQuestion().getTopic() != null) {
            return q.getSourceQuestion().getTopic().getTitle();
        }
        return truncate(q.getQuestionText(), 50);
    }

    private int avg(List<Integer> nums) {
        if (nums.isEmpty()) return 0;
        return (int) Math.round(nums.stream().mapToInt(Integer::intValue).average().orElse(0));
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }

    private String toJson(List<String> items) {
        try {
            return objectMapper.writeValueAsString(items != null ? items : List.of());
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> fromJsonList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of(json);
        }
    }

    /**
     * Computes aggregated Mock Interview performance analytics for the authenticated student.
     */
    @Transactional(readOnly = true)
    public MockInterviewAnalyticsDto getUserAnalytics(User user) {
        MockInterviewAnalyticsDto analytics = new MockInterviewAnalyticsDto();
        List<MockInterview> interviews = mockInterviewRepository.findByUserOrderByCreatedAtDesc(user);

        analytics.setTotalInterviews((long) interviews.size());
        long completedCount = interviews.stream()
                .filter(i -> "COMPLETED".equalsIgnoreCase(i.getStatus()))
                .count();
        analytics.setCompletedInterviews(completedCount);

        int totalAnswered = 0;
        List<Integer> overallScores = new ArrayList<>();
        List<Integer> techScores = new ArrayList<>();
        List<Integer> commScores = new ArrayList<>();
        List<MockInterviewAnalyticsDto.RecentScorePoint> recentPoints = new ArrayList<>();
        Map<String, List<Integer>> scoresByTech = new LinkedHashMap<>();

        for (MockInterview interview : interviews) {
            List<MockInterviewAnswer> ansList = answerRepository.findByMockInterview(interview);
            totalAnswered += ansList.size();

            scoresByTech.computeIfAbsent(interview.getTechnology(), k -> new ArrayList<>());

            Optional<MockInterviewEvaluation> evalOpt = evaluationRepository.findByMockInterview(interview);
            if (evalOpt.isPresent()) {
                MockInterviewEvaluation ev = evalOpt.get();
                overallScores.add(ev.getOverallScore());
                if (ev.getTechnicalKnowledgeScore() != null) techScores.add(ev.getTechnicalKnowledgeScore());
                if (ev.getCommunicationClarityScore() != null) commScores.add(ev.getCommunicationClarityScore());
                scoresByTech.get(interview.getTechnology()).add(ev.getOverallScore());

                if (recentPoints.size() < 6) {
                    MockInterviewAnalyticsDto.RecentScorePoint pt = new MockInterviewAnalyticsDto.RecentScorePoint();
                    pt.setInterviewId(interview.getId());
                    pt.setJobRole(interview.getJobRole());
                    pt.setTechnology(interview.getTechnology());
                    pt.setOverallScore(ev.getOverallScore());
                    pt.setTechnicalScore(ev.getTechnicalKnowledgeScore());
                    pt.setCommunicationScore(ev.getCommunicationClarityScore());
                    pt.setEvaluationMode(ev.getEvaluationMode());
                    pt.setCreatedAt(ev.getCreatedAt());
                    recentPoints.add(pt);
                }
            } else if (interview.getOverallScore() != null) {
                overallScores.add(interview.getOverallScore());
                scoresByTech.get(interview.getTechnology()).add(interview.getOverallScore());
            }
        }

        analytics.setTotalQuestionsAnswered(totalAnswered);
        analytics.setAverageOverallScore(avg(overallScores));
        analytics.setAverageTechnicalScore(avg(techScores));
        analytics.setAverageCommunicationScore(avg(commScores));
        analytics.setBestScore(overallScores.stream().mapToInt(Integer::intValue).max().orElse(0));
        analytics.setRecentScores(recentPoints);

        List<MockInterviewAnalyticsDto.TechnologyBreakdown> techStats = new ArrayList<>();
        for (Map.Entry<String, List<Integer>> entry : scoresByTech.entrySet()) {
            long countForTech = interviews.stream()
                    .filter(i -> entry.getKey().equals(i.getTechnology()))
                    .count();
            techStats.add(new MockInterviewAnalyticsDto.TechnologyBreakdown(
                    entry.getKey(),
                    (int) countForTech,
                    avg(entry.getValue())
            ));
        }
        analytics.setTechnologyStats(techStats);

        return analytics;
    }
}
