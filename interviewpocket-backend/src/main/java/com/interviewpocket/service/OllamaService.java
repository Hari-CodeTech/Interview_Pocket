package com.interviewpocket.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewpocket.dto.mockinterview.OllamaStatusDto;
import com.interviewpocket.model.MockInterview;
import com.interviewpocket.model.MockInterviewAnswer;
import com.interviewpocket.model.MockInterviewQuestion;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OllamaService {

    private static final Logger logger = LoggerFactory.getLogger(OllamaService.class);

    public static class OllamaUnavailableException extends RuntimeException {
        public OllamaUnavailableException(String message) {
            super(message);
        }
        public OllamaUnavailableException(String message, Throwable cause) {
            super(message, cause);
        }
    }

    public static class InitialQuestionResult {
        private String questionText;
        private String expectedKeyPoints;
        private String category;
        private String difficulty;
        private String interviewerIntro;
        private String modelUsed;

        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }
        public String getExpectedKeyPoints() { return expectedKeyPoints; }
        public void setExpectedKeyPoints(String expectedKeyPoints) { this.expectedKeyPoints = expectedKeyPoints; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
        public String getInterviewerIntro() { return interviewerIntro; }
        public void setInterviewerIntro(String interviewerIntro) { this.interviewerIntro = interviewerIntro; }
        public String getModelUsed() { return modelUsed; }
        public void setModelUsed(String modelUsed) { this.modelUsed = modelUsed; }
    }

    public static class TurnEvaluationResult {
        private int relevanceScore;
        private int technicalAccuracyScore;
        private int completenessScore;
        private String feedback;
        private String interviewerReaction;
        private String action; // FOLLOW_UP, CLARIFY, NEXT_TOPIC, CONCLUDE
        private String nextQuestionText;
        private String nextQuestionType; // FOLLOW_UP, CLARIFICATION, TECHNICAL, BEHAVIORAL
        private String nextCategory;
        private String nextDifficulty;
        private String nextExpectedKeyPoints;

        public int getRelevanceScore() { return relevanceScore; }
        public void setRelevanceScore(int relevanceScore) { this.relevanceScore = relevanceScore; }
        public int getTechnicalAccuracyScore() { return technicalAccuracyScore; }
        public void setTechnicalAccuracyScore(int technicalAccuracyScore) { this.technicalAccuracyScore = technicalAccuracyScore; }
        public int getCompletenessScore() { return completenessScore; }
        public void setCompletenessScore(int completenessScore) { this.completenessScore = completenessScore; }
        public String getFeedback() { return feedback; }
        public void setFeedback(String feedback) { this.feedback = feedback; }
        public String getInterviewerReaction() { return interviewerReaction; }
        public void setInterviewerReaction(String interviewerReaction) { this.interviewerReaction = interviewerReaction; }
        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }
        public String getNextQuestionText() { return nextQuestionText; }
        public void setNextQuestionText(String nextQuestionText) { this.nextQuestionText = nextQuestionText; }
        public String getNextQuestionType() { return nextQuestionType; }
        public void setNextQuestionType(String nextQuestionType) { this.nextQuestionType = nextQuestionType; }
        public String getNextCategory() { return nextCategory; }
        public void setNextCategory(String nextCategory) { this.nextCategory = nextCategory; }
        public String getNextDifficulty() { return nextDifficulty; }
        public void setNextDifficulty(String nextDifficulty) { this.nextDifficulty = nextDifficulty; }
        public String getNextExpectedKeyPoints() { return nextExpectedKeyPoints; }
        public void setNextExpectedKeyPoints(String nextExpectedKeyPoints) { this.nextExpectedKeyPoints = nextExpectedKeyPoints; }
    }

    public static class QuestionFeedbackItem {
        private int questionOrder;
        private String evaluationStatus; // CORRECT, PARTIALLY_CORRECT, INCOMPLETE, INCORRECT
        private String critique;
        private String suggestedImprovedAnswer;
        private String communicationNote;

        public int getQuestionOrder() { return questionOrder; }
        public void setQuestionOrder(int questionOrder) { this.questionOrder = questionOrder; }
        public String getEvaluationStatus() { return evaluationStatus; }
        public void setEvaluationStatus(String evaluationStatus) { this.evaluationStatus = evaluationStatus; }
        public String getCritique() { return critique; }
        public void setCritique(String critique) { this.critique = critique; }
        public String getSuggestedImprovedAnswer() { return suggestedImprovedAnswer; }
        public void setSuggestedImprovedAnswer(String suggestedImprovedAnswer) { this.suggestedImprovedAnswer = suggestedImprovedAnswer; }
        public String getCommunicationNote() { return communicationNote; }
        public void setCommunicationNote(String communicationNote) { this.communicationNote = communicationNote; }
    }

    public static class ComprehensiveEvaluationResult {
        private int overallScore;
        private int technicalKnowledgeScore;
        private int conceptClarityScore;
        private int answerRelevanceScore;
        private int communicationClarityScore;
        private int problemSolvingScore;
        private String summary;
        private List<String> keyStrengths = new ArrayList<>();
        private List<String> areasForImprovement = new ArrayList<>();
        private List<String> recommendedRevisionTopics = new ArrayList<>();
        private List<QuestionFeedbackItem> questionFeedbacks = new ArrayList<>();

        public int getOverallScore() { return overallScore; }
        public void setOverallScore(int overallScore) { this.overallScore = overallScore; }
        public int getTechnicalKnowledgeScore() { return technicalKnowledgeScore; }
        public void setTechnicalKnowledgeScore(int technicalKnowledgeScore) { this.technicalKnowledgeScore = technicalKnowledgeScore; }
        public int getConceptClarityScore() { return conceptClarityScore; }
        public void setConceptClarityScore(int conceptClarityScore) { this.conceptClarityScore = conceptClarityScore; }
        public int getAnswerRelevanceScore() { return answerRelevanceScore; }
        public void setAnswerRelevanceScore(int answerRelevanceScore) { this.answerRelevanceScore = answerRelevanceScore; }
        public int getCommunicationClarityScore() { return communicationClarityScore; }
        public void setCommunicationClarityScore(int communicationClarityScore) { this.communicationClarityScore = communicationClarityScore; }
        public int getProblemSolvingScore() { return problemSolvingScore; }
        public void setProblemSolvingScore(int problemSolvingScore) { this.problemSolvingScore = problemSolvingScore; }
        public String getSummary() { return summary; }
        public void setSummary(String summary) { this.summary = summary; }
        public List<String> getKeyStrengths() { return keyStrengths; }
        public void setKeyStrengths(List<String> keyStrengths) { this.keyStrengths = keyStrengths; }
        public List<String> getAreasForImprovement() { return areasForImprovement; }
        public void setAreasForImprovement(List<String> areasForImprovement) { this.areasForImprovement = areasForImprovement; }
        public List<String> getRecommendedRevisionTopics() { return recommendedRevisionTopics; }
        public void setRecommendedRevisionTopics(List<String> recommendedRevisionTopics) { this.recommendedRevisionTopics = recommendedRevisionTopics; }
        public List<QuestionFeedbackItem> getQuestionFeedbacks() { return questionFeedbacks; }
        public void setQuestionFeedbacks(List<QuestionFeedbackItem> questionFeedbacks) { this.questionFeedbacks = questionFeedbacks; }
    }

    @Value("${interviewpocket.ollama.base-url:http://localhost:11434}")
    private String baseUrl;

    @Value("${interviewpocket.ollama.model:llama3.2}")
    private String configuredModel;

    @Value("${interviewpocket.ollama.embedding-model:all-minilm}")
    private String configuredEmbeddingModel;

    @Value("${interviewpocket.ollama.timeout-seconds:60}")
    private int timeoutSeconds;

    private final RestTemplate statusRestTemplate;
    private final RestTemplateBuilder restTemplateBuilder;
    private final ObjectMapper objectMapper;

    public OllamaService(RestTemplateBuilder restTemplateBuilder, ObjectMapper objectMapper) {
        this.restTemplateBuilder = restTemplateBuilder;
        this.objectMapper = objectMapper;
        this.statusRestTemplate = restTemplateBuilder
                .setConnectTimeout(Duration.ofSeconds(2))
                .setReadTimeout(Duration.ofSeconds(4))
                .build();
    }

    private RestTemplate getInferenceRestTemplate() {
        return restTemplateBuilder
                .setConnectTimeout(Duration.ofSeconds(5))
                .setReadTimeout(Duration.ofSeconds(Math.max(15, timeoutSeconds)))
                .build();
    }

    /**
     * Probes local Ollama daemon to check if local inference is available.
     * Does not expose sensitive host URLs in public responses.
     */
    public OllamaStatusDto checkOllamaStatus() {
        OllamaStatusDto status = new OllamaStatusDto();
        status.setConfiguredModel(configuredModel);
        status.setConfiguredEmbeddingModel(configuredEmbeddingModel);

        try {
            String tagsUrl = baseUrl.replaceAll("/+$", "") + "/api/tags";
            ResponseEntity<Map<String, Object>> response = statusRestTemplate.exchange(
                    tagsUrl,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<>() {}
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<String> modelsList = new ArrayList<>();
                Object modelsObj = response.getBody().get("models");
                if (modelsObj instanceof List<?> list) {
                    for (Object item : list) {
                        if (item instanceof Map<?, ?> modelMap && modelMap.get("name") != null) {
                            modelsList.add(modelMap.get("name").toString());
                        }
                    }
                }
                status.setAvailableModels(modelsList);

                if (modelsList.isEmpty()) {
                    status.setOnline(true);
                    status.setHardwareReady(false);
                    status.setMessage("Ollama daemon is running, but no models are pulled yet. Run 'ollama pull " + configuredModel + "' to download a free local model.");
                } else {
                    status.setOnline(true);
                    status.setHardwareReady(true);
                    status.setMessage("Local Ollama AI engine is online with " + modelsList.size() + " model(s) ready for on-device inference.");
                }
                return status;
            }
        } catch (ResourceAccessException ex) {
            logger.debug("Ollama daemon unreachable: {}", ex.getMessage());
        } catch (Exception ex) {
            logger.debug("Error checking Ollama status: {}", ex.getMessage());
        }

        status.setOnline(false);
        status.setHardwareReady(false);
        status.setAvailableModels(List.of());
        status.setMessage("Local Ollama engine is offline. Install Ollama and run 'ollama run " + configuredModel + "' for live AI follow-up interviews (otherwise Phase 1 Question Bank mode is active).");
        return status;
    }

    /**
     * Resolves which local Ollama model to invoke (requested override if installed, configured model, or first available chat model).
     */
    public String resolveActiveModel(String requestedModel, OllamaStatusDto status) {
        if (status == null || !Boolean.TRUE.equals(status.getOnline()) || status.getAvailableModels() == null || status.getAvailableModels().isEmpty()) {
            throw new OllamaUnavailableException("Ollama is offline or has no installed models.");
        }

        List<String> available = status.getAvailableModels();
        if (requestedModel != null && !requestedModel.isBlank()) {
            for (String m : available) {
                if (m.equalsIgnoreCase(requestedModel.trim()) || m.toLowerCase(Locale.ROOT).startsWith(requestedModel.trim().toLowerCase(Locale.ROOT))) {
                    return m;
                }
            }
        }

        for (String m : available) {
            if (m.equalsIgnoreCase(configuredModel) || m.toLowerCase(Locale.ROOT).startsWith(configuredModel.toLowerCase(Locale.ROOT))) {
                return m;
            }
        }

        // Skip pure embedding models if another chat model exists
        for (String m : available) {
            if (!m.toLowerCase(Locale.ROOT).contains("minilm") && !m.toLowerCase(Locale.ROOT).contains("embed")) {
                return m;
            }
        }
        return available.get(0);
    }

    /**
     * Generates the opening interview question using local Ollama + retrieved RAG notes context.
     */
    public InitialQuestionResult generateInitialQuestion(MockInterview interview, String ragContext, String activeModel) {
        String systemPrompt = """
                You are Sarah Jenkins, a calm, professional Senior Technical Bar-Raiser conducting a live face-to-face job interview.
                Respond ONLY with valid JSON (no markdown fences, no extra prose).
                Schema:
                {
                  "interviewerIntro": "Brief 1-sentence greeting.",
                  "questionText": "One clear opening interview question.",
                  "expectedKeyPoints": "2-3 brief keywords.",
                  "category": "TECHNICAL",
                  "difficulty": "BEGINNER or INTERMEDIATE or ADVANCED"
                }
                """;

        StringBuilder userPrompt = new StringBuilder();
        userPrompt.append(String.format("Interview Configuration:\n- Job Role: %s\n- Experience Level: %s\n- Interview Type: %s\n- Difficulty: %s\n- Primary Technology: %s\n- Duration: %d minutes\n\n",
                interview.getJobRole(), interview.getExperienceLevel(), interview.getInterviewType(),
                interview.getDifficulty(), interview.getTechnology(), interview.getDurationMinutes()));

        if (ragContext != null && !ragContext.isBlank()) {
            userPrompt.append("Reference Study Notes Context:\n")
                    .append(truncateContext(ragContext, 650))
                    .append("\n\n");
        }

        userPrompt.append("Ask 1 concise opening question. Return JSON only.");

        Map<String, Object> parsed = invokeOllamaChatJson(activeModel, systemPrompt, userPrompt.toString(), 360, 1280);

        InitialQuestionResult result = new InitialQuestionResult();
        result.setModelUsed(activeModel);
        result.setInterviewerIntro(asString(parsed.get("interviewerIntro"),
                "Hello! I'm Sarah Jenkins. Thanks for joining today's " + interview.getTechnology() + " interview. Let's get started."));
        result.setQuestionText(asString(parsed.get("questionText"), ""));
        result.setExpectedKeyPoints(asString(parsed.get("expectedKeyPoints"), ""));
        result.setCategory(asString(parsed.get("category"), "TECHNICAL").toUpperCase(Locale.ROOT));
        result.setDifficulty(asString(parsed.get("difficulty"), interview.getDifficulty().toUpperCase(Locale.ROOT)).toUpperCase(Locale.ROOT));

        if (result.getQuestionText().isBlank()) {
            throw new OllamaUnavailableException("Ollama returned an empty opening question.");
        }
        return result;
    }

    /**
     * Evaluates the student's current answer and decides whether to ask a contextual follow-up,
     * request clarification, advance to a non-repeated topic, or conclude when the interview timer expires.
     */
    public TurnEvaluationResult evaluateAndGenerateNextTurn(
            MockInterview interview,
            List<MockInterviewQuestion> questions,
            List<MockInterviewAnswer> answers,
            MockInterviewQuestion currentQuestion,
            String studentAnswer,
            String ragContext,
            String activeModel,
            boolean timeExpired) {

        int answeredSoFar = answers.size();

                String systemPrompt = """
                You are Sarah Jenkins, a concise Senior Technical Interviewer.
                Grade the latest answer accurately and ask a relevant contextual next question based on what the student JUST answered.
                Rules:
                1. Reference a specific concept or detail from Student Answer inside interviewerReaction.
                2. Never repeat any question listed in Prior Questions.
                3. If timeExpired=true: set action="CONCLUDE" and nextQuestionText="".
                4. If timeExpired=false: NEVER set action="CONCLUDE". Prefer "FOLLOW_UP" (probe deeper into what they just mentioned) or "CLARIFY" (ask about a missing detail in their answer) before choosing "NEXT_TOPIC".
                5. Keep feedback <= 18 words and interviewerReaction <= 14 words.
                Return ONLY valid JSON:
                {
                  "relevanceScore": 0-100,
                  "technicalAccuracyScore": 0-100,
                  "completenessScore": 0-100,
                  "feedback": "Short technical evaluation sentence.",
                  "interviewerReaction": "Short reaction referencing their answer.",
                  "action": "FOLLOW_UP|CLARIFY|NEXT_TOPIC|CONCLUDE",
                  "nextQuestionText": "One clear follow-up or next question building on Student Answer (empty if CONCLUDE).",
                  "nextQuestionType": "FOLLOW_UP|CLARIFICATION|TECHNICAL|BEHAVIORAL"
                }
                """;

        StringBuilder prompt = new StringBuilder();
        prompt.append(String.format("Role=%s | Tech=%s | Diff=%s | Answered=%d | timeExpired=%s\n",
                interview.getJobRole(), interview.getTechnology(), interview.getDifficulty(), answeredSoFar, timeExpired));

        if (!questions.isEmpty()) {
            prompt.append("Prior Questions (DO NOT repeat):\n");
            for (MockInterviewQuestion q : questions) {
                prompt.append(String.format("- Q%d: %s\n", q.getQuestionOrder(), truncateContext(q.getQuestionText(), 90)));
            }
        }

        prompt.append("Current Q: ").append(currentQuestion.getQuestionText()).append("\n");
        prompt.append("Student Answer: ").append(truncateContext(studentAnswer, 320)).append("\n");

        if (ragContext != null && !ragContext.isBlank()) {
            prompt.append("Notes: ").append(truncateContext(ragContext, 500)).append("\n");
        }

        Map<String, Object> parsed = invokeOllamaChatJson(
                activeModel,
                systemPrompt,
                prompt.toString(),
                timeExpired ? 220 : 340,
                1280
        );

        TurnEvaluationResult res = new TurnEvaluationResult();
        res.setRelevanceScore(clampScore(parsed.get("relevanceScore"), 50));
        res.setTechnicalAccuracyScore(clampScore(parsed.get("technicalAccuracyScore"), 50));
        res.setCompletenessScore(clampScore(parsed.get("completenessScore"), 50));
        res.setFeedback(asString(parsed.get("feedback"), "Answer recorded and reviewed."));
        res.setInterviewerReaction(asString(parsed.get("interviewerReaction"), "Thank you for explaining that."));

        String action = asString(parsed.get("action"), timeExpired ? "CONCLUDE" : "FOLLOW_UP").toUpperCase(Locale.ROOT);
        if (timeExpired) {
            action = "CONCLUDE";
        } else if ("CONCLUDE".equals(action)) {
            action = "NEXT_TOPIC";
        }
        res.setAction(action);
        res.setNextQuestionText(timeExpired ? "" : asString(parsed.get("nextQuestionText"), ""));
        res.setNextQuestionType(asString(parsed.get("nextQuestionType"), "FOLLOW_UP").toUpperCase(Locale.ROOT));
        res.setNextCategory("NEXT_TOPIC".equals(action) ? "PROBLEM_SOLVING" : "TECHNICAL");
        res.setNextDifficulty(interview.getDifficulty() != null ? interview.getDifficulty().toUpperCase(Locale.ROOT) : "INTERMEDIATE");
        res.setNextExpectedKeyPoints("");

        return res;
    }

    /**
     * Generates a comprehensive final evaluation report across technical and communication dimensions
     * using local Ollama + RAG reference notes.
     */
    public ComprehensiveEvaluationResult generateComprehensiveEvaluation(
            MockInterview interview,
            List<MockInterviewQuestion> questions,
            List<MockInterviewAnswer> answers,
            String ragContext,
            String activeModel) {

        String systemPrompt = """
                You are an objective Principal Technical Interview Bar-Raiser writing a structured post-interview evaluation report.
                Rules:
                1. Clearly separate technical correctness (technicalKnowledgeScore, conceptClarityScore, answerRelevanceScore, problemSolvingScore) from communication clarity (communicationClarityScore: structure, terminology precision, conciseness of written/transcribed answers).
                2. NEVER claim to measure confidence, personality, body language, or facial expressions.
                3. Base all scores strictly on the candidate's actual transcripts below.
                Respond ONLY with valid JSON:
                {
                  "overallScore": 0-100,
                  "technicalKnowledgeScore": 0-100,
                  "conceptClarityScore": 0-100,
                  "answerRelevanceScore": 0-100,
                  "problemSolvingScore": 0-100,
                  "communicationClarityScore": 0-100,
                  "summary": "2-4 sentence executive evaluation summary distinguishing technical performance from response clarity.",
                  "keyStrengths": ["strength 1", "strength 2"],
                  "areasForImprovement": ["area 1", "area 2"],
                  "recommendedRevisionTopics": ["topic name 1", "topic name 2"],
                  "questionFeedbacks": [
                    {
                      "questionOrder": 1,
                      "evaluationStatus": "CORRECT or PARTIALLY_CORRECT or INCOMPLETE or INCORRECT",
                      "critique": "Specific technical critique of the student's response.",
                      "suggestedImprovedAnswer": "Clear, senior-level model answer the candidate should aim for.",
                      "communicationNote": "Brief note on answer structure and clarity."
                    }
                  ]
                }
                """;

        Map<Long, MockInterviewAnswer> answerByQ = new HashMap<>();
        for (MockInterviewAnswer a : answers) {
            if (a.getQuestion() != null) {
                answerByQ.put(a.getQuestion().getId(), a);
            }
        }

        StringBuilder prompt = new StringBuilder();
        prompt.append(String.format("Interview Profile:\n- Role: %s\n- Experience: %s\n- Type: %s\n- Difficulty: %s\n- Technology: %s\n\nTranscript:\n",
                interview.getJobRole(), interview.getExperienceLevel(), interview.getInterviewType(),
                interview.getDifficulty(), interview.getTechnology()));

        for (MockInterviewQuestion q : questions) {
            MockInterviewAnswer ans = answerByQ.get(q.getId());
            prompt.append(String.format("Q%d: %s\n", q.getQuestionOrder(), truncateContext(q.getQuestionText(), 100)));
            if (ans != null) {
                prompt.append(String.format("Ans (%s): %s\n",
                        ans.getInputMethod(), truncateContext(ans.getStudentAnswerText(), 160)));
                if (ans.getFeedback() != null && !ans.getFeedback().isBlank()) {
                    prompt.append("Note: ").append(truncateContext(ans.getFeedback(), 90)).append("\n");
                }
            } else {
                prompt.append("Ans: [NOT ANSWERED]\n");
            }
        }

        if (ragContext != null && !ragContext.isBlank()) {
            prompt.append("RAG Notes:\n")
                    .append(truncateContext(ragContext, 450))
                    .append("\n");
        }

        prompt.append("Evaluate concisely (summary <= 2 sentences; critique and suggestedImprovedAnswer <= 16 words each) and return complete JSON.");

        int evalTokens = Math.max(480, Math.min(1150, 220 + questions.size() * 105));
        int evalCtx = questions.size() > 5 ? 2048 : 1536;
        Map<String, Object> parsed = invokeOllamaChatJson(activeModel, systemPrompt, prompt.toString(), evalTokens, evalCtx);

        ComprehensiveEvaluationResult res = new ComprehensiveEvaluationResult();
        res.setOverallScore(clampScore(parsed.get("overallScore"), 60));
        res.setTechnicalKnowledgeScore(clampScore(parsed.get("technicalKnowledgeScore"), 60));
        res.setConceptClarityScore(clampScore(parsed.get("conceptClarityScore"), 60));
        res.setAnswerRelevanceScore(clampScore(parsed.get("answerRelevanceScore"), 60));
        res.setProblemSolvingScore(clampScore(parsed.get("problemSolvingScore"), 60));
        res.setCommunicationClarityScore(clampScore(parsed.get("communicationClarityScore"), 60));
        res.setSummary(asString(parsed.get("summary"), "Interview evaluation completed using local Ollama analysis."));
        res.setKeyStrengths(asStringList(parsed.get("keyStrengths")));
        res.setAreasForImprovement(asStringList(parsed.get("areasForImprovement")));
        res.setRecommendedRevisionTopics(asStringList(parsed.get("recommendedRevisionTopics")));

        List<QuestionFeedbackItem> fbItems = new ArrayList<>();
        Object fbObj = parsed.get("questionFeedbacks");
        if (fbObj instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof Map<?, ?> m) {
                    QuestionFeedbackItem qf = new QuestionFeedbackItem();
                    qf.setQuestionOrder(clampScore(m.get("questionOrder"), 1));
                    String st = asString(m.get("evaluationStatus"), "PARTIALLY_CORRECT").toUpperCase(Locale.ROOT);
                    if (!Set.of("CORRECT", "PARTIALLY_CORRECT", "INCOMPLETE", "INCORRECT").contains(st)) {
                        st = "PARTIALLY_CORRECT";
                    }
                    qf.setEvaluationStatus(st);
                    qf.setCritique(asString(m.get("critique"), "Review key technical concepts for this question."));
                    qf.setSuggestedImprovedAnswer(asString(m.get("suggestedImprovedAnswer"), ""));
                    qf.setCommunicationNote(asString(m.get("communicationNote"), "Keep responses structured with definition, mechanism, and example."));
                    fbItems.add(qf);
                }
            }
        }
        res.setQuestionFeedbacks(fbItems);
        return res;
    }

    private List<String> asStringList(Object obj) {
        List<String> out = new ArrayList<>();
        if (obj instanceof List<?> list) {
            for (Object o : list) {
                if (o != null && !o.toString().isBlank()) {
                    out.add(o.toString().trim());
                }
            }
        }
        return out;
    }

    private Map<String, Object> invokeOllamaChatJson(String model, String systemPrompt, String userPrompt, int numPredict) {
        return invokeOllamaChatJson(model, systemPrompt, userPrompt, numPredict, 2048);
    }

    private Map<String, Object> invokeOllamaChatJson(String model, String systemPrompt, String userPrompt, int numPredict, int numCtx) {
        String chatUrl = baseUrl.replaceAll("/+$", "") + "/api/chat";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        int maxAttempts = 2;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            int predictCeiling = attempt == 1 ? numPredict : (numPredict + 140);
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", model);
            body.put("stream", false);
            body.put("format", "json");
            body.put("keep_alive", "10m");
            body.put("options", Map.of(
                    "temperature", 0.2,
                    "top_k", 20,
                    "num_ctx", numCtx,
                    "num_predict", predictCeiling
            ));
            body.put("messages", List.of(
                    Map.of("role", "system", "content", systemPrompt),
                    Map.of("role", "user", "content", userPrompt)
            ));

            try {
                ResponseEntity<Map<String, Object>> response = getInferenceRestTemplate().exchange(
                        chatUrl,
                        HttpMethod.POST,
                        new HttpEntity<>(body, headers),
                        new ParameterizedTypeReference<>() {}
                );

                if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                    throw new OllamaUnavailableException("Ollama API returned HTTP " + response.getStatusCode());
                }

                Object messageObj = response.getBody().get("message");
                String content = null;
                if (messageObj instanceof Map<?, ?> msgMap && msgMap.get("content") != null) {
                    content = msgMap.get("content").toString();
                }

                if (content == null || content.isBlank()) {
                    if (attempt < maxAttempts) {
                        logger.warn("Ollama returned empty body (attempt {}), retrying...", attempt);
                        continue;
                    }
                    throw new OllamaUnavailableException("Ollama returned an empty response body.");
                }

                String cleanJson = stripJsonCodeFences(content);
                Map<String, Object> parsed = objectMapper.readValue(cleanJson, new TypeReference<>() {});
                if (parsed == null || parsed.isEmpty()) {
                    if (attempt < maxAttempts) {
                        logger.warn("Ollama returned empty JSON object (attempt {}), retrying...", attempt);
                        continue;
                    }
                    throw new OllamaUnavailableException("Ollama returned empty JSON object.");
                }
                return parsed;
            } catch (OllamaUnavailableException e) {
                throw e;
            } catch (ResourceAccessException e) {
                throw new OllamaUnavailableException("Ollama inference timed out or connection was lost: " + e.getMessage(), e);
            } catch (Exception e) {
                if (attempt < maxAttempts) {
                    logger.warn("Ollama JSON parse failed on attempt {} ({}); retrying with higher token ceiling...", attempt, e.getMessage());
                    continue;
                }
                throw new OllamaUnavailableException("Failed to process Ollama response: " + e.getMessage(), e);
            }
        }
        throw new OllamaUnavailableException("Failed to obtain valid JSON from Ollama.");
    }

    private String stripJsonCodeFences(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.replaceFirst("^```json\\s*", "").replaceFirst("\\s*```$", "");
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.replaceFirst("^```\\s*", "").replaceFirst("\\s*```$", "");
        }
        int start = trimmed.indexOf('{');
        int end = trimmed.lastIndexOf('}');
        if (start >= 0 && end > start) {
            trimmed = trimmed.substring(start, end + 1);
        }
        return trimmed.trim();
    }

    private String truncateContext(String text, int maxChars) {
        if (text == null) return "";
        return text.length() <= maxChars ? text : text.substring(0, maxChars) + "...";
    }

    private String asString(Object val, String fallback) {
        if (val == null) return fallback;
        if (val instanceof List<?> list) {
            String joined = list.stream()
                    .filter(Objects::nonNull)
                    .map(o -> o.toString().trim())
                    .filter(s -> !s.isBlank())
                    .collect(Collectors.joining("; "));
            return joined.isBlank() ? fallback : joined;
        }
        String str = val.toString().trim();
        return str.isBlank() ? fallback : str;
    }

    private int clampScore(Object val, int fallback) {
        if (val == null) return fallback;
        try {
            int parsed = (int) Math.round(Double.parseDouble(val.toString()));
            return Math.max(0, Math.min(100, parsed));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    public String getConfiguredModel() {
        return configuredModel;
    }
}
