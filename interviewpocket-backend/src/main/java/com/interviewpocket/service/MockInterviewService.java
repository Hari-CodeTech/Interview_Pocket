package com.interviewpocket.service;

import com.interviewpocket.dto.mockinterview.*;
import com.interviewpocket.model.*;
import com.interviewpocket.rag.RagVectorStoreService;
import com.interviewpocket.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class MockInterviewService {

    private static final Logger logger = LoggerFactory.getLogger(MockInterviewService.class);

    // Prevents concurrent Ollama generation requests for the same interview session
    private final Set<Long> inFlightInterviewLocks = ConcurrentHashMap.newKeySet();

    private final MockInterviewRepository mockInterviewRepository;
    private final MockInterviewQuestionRepository questionRepository;
    private final MockInterviewAnswerRepository answerRepository;
    private final InterviewQuestionRepository interviewQuestionRepository;
    private final SubjectRepository subjectRepository;
    private final OllamaService ollamaService;
    private final RagVectorStoreService ragVectorStoreService;

    public MockInterviewService(
            MockInterviewRepository mockInterviewRepository,
            MockInterviewQuestionRepository questionRepository,
            MockInterviewAnswerRepository answerRepository,
            InterviewQuestionRepository interviewQuestionRepository,
            SubjectRepository subjectRepository,
            OllamaService ollamaService,
            RagVectorStoreService ragVectorStoreService) {
        this.mockInterviewRepository = mockInterviewRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.interviewQuestionRepository = interviewQuestionRepository;
        this.subjectRepository = subjectRepository;
        this.ollamaService = ollamaService;
        this.ragVectorStoreService = ragVectorStoreService;
    }

    /**
     * Creates and starts a new mock interview session for the authenticated student.
     * Uses local Ollama + RAG notes when Ollama is online; falls back transparently to
     * Verified Question Bank mode when Ollama is offline (never faking AI responses).
     */
    @Transactional
    public MockInterviewResponseDto createAndStartInterview(User user, MockInterviewConfigRequest config) {
        if (user == null) {
            throw new IllegalArgumentException("Authenticated user is required to configure an interview.");
        }

        MockInterview interview = new MockInterview();
        interview.setUser(user);
        interview.setJobRole(config.getJobRole());
        interview.setExperienceLevel(config.getExperienceLevel());
        interview.setInterviewType(config.getInterviewType());
        interview.setDifficulty(config.getDifficulty());
        interview.setTechnology(config.getTechnology());

        int duration = (config.getDurationMinutes() != null && config.getDurationMinutes() > 0)
                ? config.getDurationMinutes() : 15;
        // 0 = Continuous flow-based questioning until timer expires (or student ends session)
        int targetCount = 0;

        interview.setDurationMinutes(duration);
        interview.setTargetQuestionCount(targetCount);
        interview.setStatus("IN_PROGRESS");
        interview.setStartedAt(LocalDateTime.now());

        String interviewerReply = null;
        String aiWarning = null;

        OllamaStatusDto ollamaStatus = ollamaService.checkOllamaStatus();
        if (Boolean.TRUE.equals(ollamaStatus.getOnline()) && Boolean.TRUE.equals(ollamaStatus.getHardwareReady())) {
            try {
                String activeModel = ollamaService.resolveActiveModel(config.getSelectedModel(), ollamaStatus);
                RagVectorStoreService.RagContextResult ragResult = ragVectorStoreService.retrieveGroundedMockInterviewContext(
                        config.getTechnology(),
                        config.getTechnology() + " " + config.getJobRole() + " " + config.getInterviewType() + " " + config.getDifficulty(),
                        2
                );

                interview.setAiEngineMode(ragResult.isGrounded() ? "OLLAMA_RAG" : "OLLAMA_DIRECT");
                interview.setAiModelName(activeModel);
                interview.setRagGrounded(ragResult.isGrounded());
                MockInterview savedInterview = mockInterviewRepository.save(interview);

                OllamaService.InitialQuestionResult initQ = ollamaService.generateInitialQuestion(savedInterview, ragResult.getContextText(), activeModel);

                MockInterviewQuestion firstQ = new MockInterviewQuestion();
                firstQ.setMockInterview(savedInterview);
                firstQ.setQuestionOrder(1);
                firstQ.setQuestionType("INITIAL");
                firstQ.setQuestionText(initQ.getQuestionText());
                firstQ.setExpectedKeyPoints(initQ.getExpectedKeyPoints());
                firstQ.setCategory(initQ.getCategory());
                firstQ.setDifficulty(initQ.getDifficulty());
                questionRepository.save(firstQ);

                savedInterview.setQuestions(new ArrayList<>(List.of(firstQ)));
                interviewerReply = initQ.getInterviewerIntro();

                MockInterviewResponseDto dto = mapToDto(savedInterview);
                dto.setInterviewerReply(interviewerReply);
                dto.setRagGrounded(ragResult.isGrounded());
                dto.setRagSourceSummary(ragResult.getSourceSummary());
                if (!ragResult.isGrounded() && ragResult.getLimitationNote() != null) {
                    dto.setAiWarning(ragResult.getLimitationNote());
                }
                return dto;
            } catch (OllamaService.OllamaUnavailableException ex) {
                logger.warn("Ollama AI start failed; starting in Verified Question Bank mode: {}", ex.getMessage());
                aiWarning = "Local Ollama engine failed during startup (" + ex.getMessage() + "). Started in Verified Question Bank mode.";
            }
        } else {
            aiWarning = ollamaStatus.getMessage();
        }

        // Honest Question Bank Mode (when Ollama is offline or unavailable): seed initial question & pull next dynamically while time remains
        interview.setAiEngineMode("QUESTION_BANK");
        interview.setAiModelName(null);
        MockInterview savedInterview = mockInterviewRepository.save(interview);

        List<MockInterviewQuestion> bankQuestions = selectQuestionsFromBank(savedInterview, config.getTechnology(), config.getDifficulty(), 1, Set.of());
        questionRepository.saveAll(bankQuestions);
        savedInterview.setQuestions(bankQuestions);

        MockInterviewResponseDto dto = mapToDto(savedInterview);
        dto.setInterviewerReply("Welcome to your " + config.getTechnology() + " practice interview. Let's begin with your first question.");
        dto.setAiWarning(aiWarning);
        return dto;
    }

    /**
     * Retrieves an interview session by ID, strictly enforcing that it belongs to the authenticated user.
     */
    @Transactional(readOnly = true)
    public MockInterviewResponseDto getInterviewDetails(User user, Long interviewId) {
        MockInterview interview = mockInterviewRepository.findByIdAndUser(interviewId, user)
                .orElseThrow(() -> new NoSuchElementException("Mock interview session not found or access denied."));
        return mapToDto(interview);
    }

    /**
     * Submits an answer for a question in an active interview session.
     * In OLLAMA_RAG mode, evaluates the answer using Ollama + RAG study notes and asks a contextual follow-up or next question.
     */
    @Transactional
    public MockInterviewResponseDto submitAnswer(User user, Long interviewId, SubmitAnswerRequest request) {
        MockInterview interview = mockInterviewRepository.findByIdAndUser(interviewId, user)
                .orElseThrow(() -> new NoSuchElementException("Mock interview session not found or access denied."));

        if ("COMPLETED".equalsIgnoreCase(interview.getStatus()) || "TERMINATED".equalsIgnoreCase(interview.getStatus())) {
            throw new IllegalStateException("Cannot submit answers to an interview that is already " + interview.getStatus());
        }

        MockInterviewQuestion question = questionRepository.findByIdAndMockInterview(request.getQuestionId(), interview)
                .orElseThrow(() -> new NoSuchElementException("Question does not belong to this interview session."));

        if (!inFlightInterviewLocks.add(interviewId)) {
            throw new IllegalStateException("An evaluation or next-question generation is already in progress for this interview. Please wait a moment.");
        }

        try {
            Optional<MockInterviewAnswer> existingAnswer = answerRepository.findByMockInterviewAndQuestion(interview, question);
            MockInterviewAnswer answer = existingAnswer.orElseGet(MockInterviewAnswer::new);
            answer.setMockInterview(interview);
            answer.setQuestion(question);
            answer.setStudentAnswerText(request.getStudentAnswerText());
            answer.setInputMethod(request.getInputMethod() != null ? request.getInputMethod().toUpperCase() : "TEXT");
            answer.setTimeTakenSeconds(request.getTimeTakenSeconds() != null ? request.getTimeTakenSeconds() : 0);
            answer = answerRepository.save(answer);

            List<MockInterviewQuestion> allQuestions = questionRepository.findByMockInterviewOrderByQuestionOrderAsc(interview);
            List<MockInterviewAnswer> allAnswers = answerRepository.findByMockInterview(interview);

            long elapsedSeconds = interview.getStartedAt() != null
                    ? Duration.between(interview.getStartedAt(), LocalDateTime.now()).getSeconds()
                    : 0L;
            boolean timeExpired = elapsedSeconds >= (interview.getDurationMinutes() * 60L);

            String interviewerReply = null;
            String lastAnswerFeedback = null;
            String aiWarning = null;
            String ragSourceSummary = null;
            boolean ragGrounded = Boolean.TRUE.equals(interview.getRagGrounded());

            boolean isOllamaSession = ("OLLAMA_RAG".equalsIgnoreCase(interview.getAiEngineMode())
                    || "OLLAMA_DIRECT".equalsIgnoreCase(interview.getAiEngineMode()))
                    && interview.getAiModelName() != null;

            if (isOllamaSession) {
                try {
                    RagVectorStoreService.RagContextResult ragResult = ragVectorStoreService.retrieveGroundedMockInterviewContext(
                            interview.getTechnology(),
                            question.getQuestionText() + " " + request.getStudentAnswerText(),
                            2
                    );
                    ragGrounded = ragResult.isGrounded();
                    ragSourceSummary = ragResult.getSourceSummary();
                    if (!ragResult.isGrounded() && ragResult.getLimitationNote() != null) {
                        aiWarning = ragResult.getLimitationNote();
                    }

                    OllamaService.TurnEvaluationResult turn = ollamaService.evaluateAndGenerateNextTurn(
                            interview,
                            allQuestions,
                            allAnswers,
                            question,
                            request.getStudentAnswerText(),
                            ragResult.getContextText(),
                            interview.getAiModelName(),
                            timeExpired
                    );

                    answer.setRelevanceScore(turn.getRelevanceScore());
                    answer.setTechnicalAccuracyScore(turn.getTechnicalAccuracyScore());
                    answer.setCompletenessScore(turn.getCompletenessScore());
                    answer.setFeedback(turn.getFeedback());
                    answerRepository.save(answer);

                    lastAnswerFeedback = turn.getFeedback();
                    interviewerReply = turn.getInterviewerReaction();

                    if (timeExpired) {
                        interview.setStatus("COMPLETED");
                        interview.setEndedAt(LocalDateTime.now());
                        interview.setOverallScore(computeAverageScore(allAnswers));
                        mockInterviewRepository.save(interview);
                        interviewerReply = (interviewerReply != null ? interviewerReply + " " : "") + "Your scheduled interview time has concluded.";
                    } else {
                        boolean alreadyAsked = allQuestions.stream()
                                .anyMatch(q -> q.getQuestionText().equalsIgnoreCase(turn.getNextQuestionText()));

                        MockInterviewQuestion nextQ = new MockInterviewQuestion();
                        nextQ.setMockInterview(interview);
                        nextQ.setQuestionOrder(allQuestions.size() + 1);
                        nextQ.setQuestionType(turn.getNextQuestionType());
                        nextQ.setCategory(turn.getNextCategory());
                        nextQ.setDifficulty(turn.getNextDifficulty());
                        nextQ.setExpectedKeyPoints(turn.getNextExpectedKeyPoints());

                        if (!alreadyAsked && !turn.getNextQuestionText().isBlank()) {
                            nextQ.setQuestionText(turn.getNextQuestionText());
                            questionRepository.save(nextQ);
                        } else {
                            Set<String> askedTexts = allQuestions.stream()
                                    .map(q -> q.getQuestionText().toLowerCase(Locale.ROOT))
                                    .collect(Collectors.toSet());
                            List<MockInterviewQuestion> supplemented = selectQuestionsFromBank(
                                    interview, interview.getTechnology(), interview.getDifficulty(), 1, askedTexts);
                            if (!supplemented.isEmpty()) {
                                supplemented.get(0).setQuestionOrder(allQuestions.size() + 1);
                                questionRepository.save(supplemented.get(0));
                            } else {
                                interview.setStatus("COMPLETED");
                                interview.setEndedAt(LocalDateTime.now());
                                interview.setOverallScore(computeAverageScore(allAnswers));
                                mockInterviewRepository.save(interview);
                            }
                        }
                    }

                    MockInterviewResponseDto dto = mapToDto(interview);
                    dto.setInterviewerReply(interviewerReply);
                    dto.setLastAnswerFeedback(lastAnswerFeedback);
                    dto.setRagGrounded(ragGrounded);
                    dto.setRagSourceSummary(ragSourceSummary);
                    if (aiWarning != null) dto.setAiWarning(aiWarning);
                    return dto;
                } catch (OllamaService.OllamaUnavailableException ex) {
                    logger.warn("Ollama failed mid-interview on session {}: {}", interview.getId(), ex.getMessage());
                    aiWarning = "Local Ollama stopped responding (" + ex.getMessage() + "). Next question switched to Verified Question Bank without fabricated AI scores.";
                    interview.setAiEngineMode("QUESTION_BANK");
                    mockInterviewRepository.save(interview);

                    if (!timeExpired) {
                        Set<String> askedTexts = allQuestions.stream()
                                .map(q -> q.getQuestionText().toLowerCase(Locale.ROOT))
                                .collect(Collectors.toSet());
                        List<MockInterviewQuestion> fallbackQs = selectQuestionsFromBank(
                                interview, interview.getTechnology(), interview.getDifficulty(), 1, askedTexts);
                        if (!fallbackQs.isEmpty()) {
                            fallbackQs.get(0).setQuestionOrder(allQuestions.size() + 1);
                            questionRepository.saveAll(fallbackQs);
                            allQuestions = questionRepository.findByMockInterviewOrderByQuestionOrderAsc(interview);
                        }
                    }
                }
            }

            // Standard Question Bank flow-based progression up to remaining time
            if (timeExpired) {
                interview.setStatus("COMPLETED");
                interview.setEndedAt(LocalDateTime.now());
                mockInterviewRepository.save(interview);
            } else {
                Set<Long> answeredQuestionIds = allAnswers.stream()
                        .map(a -> a.getQuestion().getId())
                        .collect(Collectors.toSet());
                boolean allAnswered = allQuestions.stream().allMatch(q -> answeredQuestionIds.contains(q.getId()));
                if (allAnswered) {
                    Set<String> askedTexts = allQuestions.stream()
                            .map(q -> q.getQuestionText().toLowerCase(Locale.ROOT))
                            .collect(Collectors.toSet());
                    List<MockInterviewQuestion> nextBank = selectQuestionsFromBank(
                            interview, interview.getTechnology(), interview.getDifficulty(), 1, askedTexts);
                    if (!nextBank.isEmpty()) {
                        nextBank.get(0).setQuestionOrder(allQuestions.size() + 1);
                        questionRepository.save(nextBank.get(0));
                        interviewerReply = "Answer recorded. Let's continue with the next question.";
                    } else {
                        interview.setStatus("COMPLETED");
                        interview.setEndedAt(LocalDateTime.now());
                        mockInterviewRepository.save(interview);
                        interviewerReply = "All available questions for this topic pool have been covered. Session completed.";
                    }
                }
            }

            MockInterviewResponseDto dto = mapToDto(interview);
            dto.setInterviewerReply(interviewerReply);
            dto.setLastAnswerFeedback(lastAnswerFeedback);
            dto.setAiWarning(aiWarning);
            return dto;
        } finally {
            inFlightInterviewLocks.remove(interviewId);
        }
    }

    /**
     * Transitions interview status (PAUSED, IN_PROGRESS, COMPLETED, TERMINATED).
     */
    @Transactional
    public MockInterviewResponseDto updateStatus(User user, Long interviewId, String newStatus) {
        MockInterview interview = mockInterviewRepository.findByIdAndUser(interviewId, user)
                .orElseThrow(() -> new NoSuchElementException("Mock interview session not found or access denied."));

        String cleanStatus = newStatus.trim().toUpperCase();
        if (!Set.of("IN_PROGRESS", "PAUSED", "COMPLETED", "TERMINATED").contains(cleanStatus)) {
            throw new IllegalArgumentException("Invalid status transition: " + newStatus);
        }

        interview.setStatus(cleanStatus);
        if ("COMPLETED".equals(cleanStatus) || "TERMINATED".equals(cleanStatus)) {
            if (interview.getEndedAt() == null) {
                interview.setEndedAt(LocalDateTime.now());
            }
            if (interview.getOverallScore() == null) {
                List<MockInterviewAnswer> answers = answerRepository.findByMockInterview(interview);
                Integer avg = computeAverageScore(answers);
                if (avg != null) {
                    interview.setOverallScore(avg);
                }
            }
        }
        mockInterviewRepository.save(interview);
        return mapToDto(interview);
    }

    /**
     * Returns history of past mock interviews for the authenticated user.
     */
    @Transactional(readOnly = true)
    public List<MockInterviewResponseDto> getUserInterviewHistory(User user) {
        List<MockInterview> history = mockInterviewRepository.findByUserOrderByCreatedAtDesc(user);
        return history.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private Integer computeAverageScore(List<MockInterviewAnswer> answers) {
        List<Integer> scored = new ArrayList<>();
        for (MockInterviewAnswer a : answers) {
            if (a.getTechnicalAccuracyScore() != null && a.getRelevanceScore() != null) {
                int comp = a.getCompletenessScore() != null ? a.getCompletenessScore() : a.getRelevanceScore();
                scored.add((int) Math.round((a.getTechnicalAccuracyScore() * 0.5) + (a.getRelevanceScore() * 0.25) + (comp * 0.25)));
            }
        }
        if (scored.isEmpty()) return null;
        return (int) Math.round(scored.stream().mapToInt(Integer::intValue).average().orElse(0));
    }

    // Helper: Select verified questions from DB pool matching technology & difficulty
    private List<MockInterviewQuestion> selectQuestionsFromBank(
            MockInterview interview, String technology, String difficulty, int count, Set<String> excludeTextsLower) {
        List<InterviewQuestion> candidatePool = new ArrayList<>();

        String tech = technology != null ? technology.toLowerCase(Locale.ROOT) : "core java";
        String targetSlug = "core-java";
        if (tech.contains("react")) {
            targetSlug = "react";
        } else if (tech.contains("mysql") || tech.contains("sql")) {
            targetSlug = "mysql";
        } else if (tech.contains("advanced java") || tech.contains("spring") || tech.contains("hibernate")
                || tech.contains("jdbc") || tech.contains("servlet") || tech.contains("jsp")) {
            targetSlug = "advanced-java";
        } else if (tech.contains("frontend") || tech.contains("html") || tech.contains("css") || tech.contains("javascript")) {
            targetSlug = "frontend";
        }

        Optional<Subject> subjectOpt = subjectRepository.findBySlug(targetSlug);
        if (subjectOpt.isPresent()) {
            candidatePool = new ArrayList<>(interviewQuestionRepository.findBySubjectIdOrderByDisplayOrderAsc(subjectOpt.get().getId()));
        }

        if (candidatePool.isEmpty()) {
            candidatePool = new ArrayList<>(interviewQuestionRepository.findAll());
        }

        candidatePool = candidatePool.stream()
                .filter(q -> q.getQuestion() != null && !excludeTextsLower.contains(q.getQuestion().toLowerCase(Locale.ROOT)))
                .collect(Collectors.toList());

        Collections.shuffle(candidatePool);

        String diff = difficulty != null ? difficulty.toUpperCase(Locale.ROOT) : "INTERMEDIATE";
        List<InterviewQuestion> filtered = candidatePool.stream()
                .filter(q -> q.getDifficulty() != null && q.getDifficulty().equalsIgnoreCase(diff))
                .collect(Collectors.toList());

        if (filtered.size() < count) {
            filtered = candidatePool;
        }

        List<MockInterviewQuestion> result = new ArrayList<>();
        int selectedCount = Math.min(count, filtered.size());

        for (int i = 0; i < selectedCount; i++) {
            InterviewQuestion dbQ = filtered.get(i);
            MockInterviewQuestion mq = new MockInterviewQuestion();
            mq.setMockInterview(interview);
            mq.setQuestionOrder(i + 1);
            mq.setQuestionType(i == 0 ? "INITIAL" : "TECHNICAL");
            mq.setQuestionText(dbQ.getQuestion());
            mq.setExpectedKeyPoints(dbQ.getSimpleAnswer());
            mq.setCategory("TECHNICAL");
            mq.setDifficulty(dbQ.getDifficulty() != null ? dbQ.getDifficulty() : "INTERMEDIATE");
            mq.setSourceQuestion(dbQ);
            result.add(mq);
        }

        return result;
    }

    // Helper: Map Entity to Response DTO
    private MockInterviewResponseDto mapToDto(MockInterview interview) {
        MockInterviewResponseDto dto = new MockInterviewResponseDto();
        dto.setId(interview.getId());
        dto.setJobRole(interview.getJobRole());
        dto.setExperienceLevel(interview.getExperienceLevel());
        dto.setInterviewType(interview.getInterviewType());
        dto.setDifficulty(interview.getDifficulty());
        dto.setTechnology(interview.getTechnology());
        dto.setDurationMinutes(interview.getDurationMinutes());
        dto.setStatus(interview.getStatus());
        dto.setAiEngineMode(interview.getAiEngineMode());
        dto.setAiModelName(interview.getAiModelName());
        dto.setRagGrounded(Boolean.TRUE.equals(interview.getRagGrounded()));
        dto.setTargetQuestionCount(interview.getTargetQuestionCount());
        dto.setStartedAt(interview.getStartedAt());
        dto.setEndedAt(interview.getEndedAt());
        dto.setOverallScore(interview.getOverallScore());
        dto.setCreatedAt(interview.getCreatedAt());

        List<MockInterviewQuestion> questions = questionRepository.findByMockInterviewOrderByQuestionOrderAsc(interview);
        List<MockInterviewAnswer> answers = answerRepository.findByMockInterview(interview);

        Map<Long, MockInterviewAnswer> answerMap = answers.stream()
                .collect(Collectors.toMap(a -> a.getQuestion().getId(), a -> a, (k1, k2) -> k1));

        List<MockInterviewQuestionDto> questionDtos = new ArrayList<>();
        MockInterviewQuestionDto firstUnanswered = null;

        for (int i = 0; i < questions.size(); i++) {
            MockInterviewQuestion q = questions.get(i);
            MockInterviewQuestionDto qDto = new MockInterviewQuestionDto();
            qDto.setId(q.getId());
            qDto.setQuestionOrder(q.getQuestionOrder());
            qDto.setQuestionType(q.getQuestionType());
            qDto.setQuestionText(q.getQuestionText());
            qDto.setCategory(q.getCategory());
            qDto.setDifficulty(q.getDifficulty());

            MockInterviewAnswer ans = answerMap.get(q.getId());
            if (ans != null) {
                qDto.setAnswered(true);
                qDto.setStudentAnswer(ans.getStudentAnswerText());
                qDto.setFeedback(ans.getFeedback());
                qDto.setRelevanceScore(ans.getRelevanceScore());
                qDto.setTechnicalAccuracyScore(ans.getTechnicalAccuracyScore());
                qDto.setCompletenessScore(ans.getCompletenessScore());
            } else {
                qDto.setAnswered(false);
                if (firstUnanswered == null) {
                    firstUnanswered = qDto;
                    dto.setCurrentQuestionIndex(i);
                }
            }
            questionDtos.add(qDto);
        }

        dto.setQuestions(questionDtos);
        dto.setTotalQuestions(questions.size());
        dto.setAnsweredQuestions(answers.size());
        dto.setCurrentQuestion(firstUnanswered != null ? firstUnanswered : (questionDtos.isEmpty() ? null : questionDtos.get(questionDtos.size() - 1)));

        return dto;
    }
}
