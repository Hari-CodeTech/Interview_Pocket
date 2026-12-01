package com.interviewpocket.dto.mockinterview;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class MockInterviewReportDto {

    public static class RevisionTopicDto {
        private String title;
        private String subjectSlug;
        private String topicSlug;

        public RevisionTopicDto() {}

        public RevisionTopicDto(String title, String subjectSlug, String topicSlug) {
            this.title = title;
            this.subjectSlug = subjectSlug;
            this.topicSlug = topicSlug;
        }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSubjectSlug() { return subjectSlug; }
        public void setSubjectSlug(String subjectSlug) { this.subjectSlug = subjectSlug; }
        public String getTopicSlug() { return topicSlug; }
        public void setTopicSlug(String topicSlug) { this.topicSlug = topicSlug; }
    }

    private Long interviewId;
    private Long evaluationId;
    private String jobRole;
    private String experienceLevel;
    private String interviewType;
    private String difficulty;
    private String technology;
    private Integer durationMinutes;
    private String status;
    private String aiEngineMode;
    private String aiModelName;
    private String evaluationMode; // OLLAMA_AI or REFERENCE_RUBRIC
    private String evaluationDisclaimer;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
    private LocalDateTime evaluatedAt;

    // Overall & 5 Core Dimensions (separating technical correctness from communication clarity)
    private Integer overallScore;
    private Integer technicalKnowledgeScore;
    private Integer conceptClarityScore;
    private Integer answerRelevanceScore;
    private Integer problemSolvingScore;
    private Integer communicationClarityScore;

    // Answer breakdown counts
    private Integer totalQuestions = 0;
    private Integer answeredQuestions = 0;
    private Integer correctCount = 0;
    private Integer partiallyCorrectCount = 0;
    private Integer incompleteCount = 0;
    private Integer incorrectCount = 0;

    private String summary;
    private List<String> keyStrengths = new ArrayList<>();
    private List<String> areasForImprovement = new ArrayList<>();
    private List<RevisionTopicDto> recommendedRevisionTopics = new ArrayList<>();
    private List<MockInterviewFeedbackDto> feedbacks = new ArrayList<>();

    public MockInterviewReportDto() {}

    public Long getInterviewId() { return interviewId; }
    public void setInterviewId(Long interviewId) { this.interviewId = interviewId; }

    public Long getEvaluationId() { return evaluationId; }
    public void setEvaluationId(Long evaluationId) { this.evaluationId = evaluationId; }

    public String getJobRole() { return jobRole; }
    public void setJobRole(String jobRole) { this.jobRole = jobRole; }

    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }

    public String getInterviewType() { return interviewType; }
    public void setInterviewType(String interviewType) { this.interviewType = interviewType; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public String getTechnology() { return technology; }
    public void setTechnology(String technology) { this.technology = technology; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAiEngineMode() { return aiEngineMode; }
    public void setAiEngineMode(String aiEngineMode) { this.aiEngineMode = aiEngineMode; }

    public String getAiModelName() { return aiModelName; }
    public void setAiModelName(String aiModelName) { this.aiModelName = aiModelName; }

    public String getEvaluationMode() { return evaluationMode; }
    public void setEvaluationMode(String evaluationMode) { this.evaluationMode = evaluationMode; }

    public String getEvaluationDisclaimer() { return evaluationDisclaimer; }
    public void setEvaluationDisclaimer(String evaluationDisclaimer) { this.evaluationDisclaimer = evaluationDisclaimer; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getEndedAt() { return endedAt; }
    public void setEndedAt(LocalDateTime endedAt) { this.endedAt = endedAt; }

    public LocalDateTime getEvaluatedAt() { return evaluatedAt; }
    public void setEvaluatedAt(LocalDateTime evaluatedAt) { this.evaluatedAt = evaluatedAt; }

    public Integer getOverallScore() { return overallScore; }
    public void setOverallScore(Integer overallScore) { this.overallScore = overallScore; }

    public Integer getTechnicalKnowledgeScore() { return technicalKnowledgeScore; }
    public void setTechnicalKnowledgeScore(Integer technicalKnowledgeScore) { this.technicalKnowledgeScore = technicalKnowledgeScore; }

    public Integer getConceptClarityScore() { return conceptClarityScore; }
    public void setConceptClarityScore(Integer conceptClarityScore) { this.conceptClarityScore = conceptClarityScore; }

    public Integer getAnswerRelevanceScore() { return answerRelevanceScore; }
    public void setAnswerRelevanceScore(Integer answerRelevanceScore) { this.answerRelevanceScore = answerRelevanceScore; }

    public Integer getProblemSolvingScore() { return problemSolvingScore; }
    public void setProblemSolvingScore(Integer problemSolvingScore) { this.problemSolvingScore = problemSolvingScore; }

    public Integer getCommunicationClarityScore() { return communicationClarityScore; }
    public void setCommunicationClarityScore(Integer communicationClarityScore) { this.communicationClarityScore = communicationClarityScore; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }

    public Integer getAnsweredQuestions() { return answeredQuestions; }
    public void setAnsweredQuestions(Integer answeredQuestions) { this.answeredQuestions = answeredQuestions; }

    public Integer getCorrectCount() { return correctCount; }
    public void setCorrectCount(Integer correctCount) { this.correctCount = correctCount; }

    public Integer getPartiallyCorrectCount() { return partiallyCorrectCount; }
    public void setPartiallyCorrectCount(Integer partiallyCorrectCount) { this.partiallyCorrectCount = partiallyCorrectCount; }

    public Integer getIncompleteCount() { return incompleteCount; }
    public void setIncompleteCount(Integer incompleteCount) { this.incompleteCount = incompleteCount; }

    public Integer getIncorrectCount() { return incorrectCount; }
    public void setIncorrectCount(Integer incorrectCount) { this.incorrectCount = incorrectCount; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public List<String> getKeyStrengths() { return keyStrengths; }
    public void setKeyStrengths(List<String> keyStrengths) { this.keyStrengths = keyStrengths; }

    public List<String> getAreasForImprovement() { return areasForImprovement; }
    public void setAreasForImprovement(List<String> areasForImprovement) { this.areasForImprovement = areasForImprovement; }

    public List<RevisionTopicDto> getRecommendedRevisionTopics() { return recommendedRevisionTopics; }
    public void setRecommendedRevisionTopics(List<RevisionTopicDto> recommendedRevisionTopics) { this.recommendedRevisionTopics = recommendedRevisionTopics; }

    public List<MockInterviewFeedbackDto> getFeedbacks() { return feedbacks; }
    public void setFeedbacks(List<MockInterviewFeedbackDto> feedbacks) { this.feedbacks = feedbacks; }
}
