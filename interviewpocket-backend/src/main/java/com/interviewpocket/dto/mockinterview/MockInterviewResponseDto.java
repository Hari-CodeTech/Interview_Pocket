package com.interviewpocket.dto.mockinterview;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class MockInterviewResponseDto {
    private Long id;
    private String jobRole;
    private String experienceLevel;
    private String interviewType;
    private String difficulty;
    private String technology;
    private Integer durationMinutes;
    private String status;
    private String aiEngineMode;
    private String aiModelName;
    private Boolean ragGrounded = false;
    private String ragSourceSummary;
    private Integer targetQuestionCount;
    private String interviewerReply;
    private String lastAnswerFeedback;
    private String aiWarning;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
    private Integer overallScore;
    private Integer totalQuestions = 0;
    private Integer answeredQuestions = 0;
    private Integer currentQuestionIndex = 0;
    private MockInterviewQuestionDto currentQuestion;
    private List<MockInterviewQuestionDto> questions = new ArrayList<>();
    private LocalDateTime createdAt;

    public MockInterviewResponseDto() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getJobRole() {
        return jobRole;
    }

    public void setJobRole(String jobRole) {
        this.jobRole = jobRole;
    }

    public String getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(String experienceLevel) {
        this.experienceLevel = experienceLevel;
    }

    public String getInterviewType() {
        return interviewType;
    }

    public void setInterviewType(String interviewType) {
        this.interviewType = interviewType;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getTechnology() {
        return technology;
    }

    public void setTechnology(String technology) {
        this.technology = technology;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getAiEngineMode() {
        return aiEngineMode;
    }

    public void setAiEngineMode(String aiEngineMode) {
        this.aiEngineMode = aiEngineMode;
    }

    public String getAiModelName() {
        return aiModelName;
    }

    public void setAiModelName(String aiModelName) {
        this.aiModelName = aiModelName;
    }

    public Boolean getRagGrounded() {
        return ragGrounded;
    }

    public void setRagGrounded(Boolean ragGrounded) {
        this.ragGrounded = ragGrounded;
    }

    public String getRagSourceSummary() {
        return ragSourceSummary;
    }

    public void setRagSourceSummary(String ragSourceSummary) {
        this.ragSourceSummary = ragSourceSummary;
    }

    public Integer getTargetQuestionCount() {
        return targetQuestionCount;
    }

    public void setTargetQuestionCount(Integer targetQuestionCount) {
        this.targetQuestionCount = targetQuestionCount;
    }

    public String getInterviewerReply() {
        return interviewerReply;
    }

    public void setInterviewerReply(String interviewerReply) {
        this.interviewerReply = interviewerReply;
    }

    public String getLastAnswerFeedback() {
        return lastAnswerFeedback;
    }

    public void setLastAnswerFeedback(String lastAnswerFeedback) {
        this.lastAnswerFeedback = lastAnswerFeedback;
    }

    public String getAiWarning() {
        return aiWarning;
    }

    public void setAiWarning(String aiWarning) {
        this.aiWarning = aiWarning;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getEndedAt() {
        return endedAt;
    }

    public void setEndedAt(LocalDateTime endedAt) {
        this.endedAt = endedAt;
    }

    public Integer getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }

    public Integer getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(Integer totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public Integer getAnsweredQuestions() {
        return answeredQuestions;
    }

    public void setAnsweredQuestions(Integer answeredQuestions) {
        this.answeredQuestions = answeredQuestions;
    }

    public Integer getCurrentQuestionIndex() {
        return currentQuestionIndex;
    }

    public void setCurrentQuestionIndex(Integer currentQuestionIndex) {
        this.currentQuestionIndex = currentQuestionIndex;
    }

    public MockInterviewQuestionDto getCurrentQuestion() {
        return currentQuestion;
    }

    public void setCurrentQuestion(MockInterviewQuestionDto currentQuestion) {
        this.currentQuestion = currentQuestion;
    }

    public List<MockInterviewQuestionDto> getQuestions() {
        return questions;
    }

    public void setQuestions(List<MockInterviewQuestionDto> questions) {
        this.questions = questions;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
