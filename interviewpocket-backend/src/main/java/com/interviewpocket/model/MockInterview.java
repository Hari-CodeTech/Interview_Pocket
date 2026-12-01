package com.interviewpocket.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "mock_interviews")
public class MockInterview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @Column(name = "job_role", length = 100, nullable = false)
    private String jobRole; // e.g. "Java Developer", "Full Stack Java Developer", etc.

    @Column(name = "experience_level", length = 50, nullable = false)
    private String experienceLevel; // "Fresher", "0–1 Year", "1–2 Years"

    @Column(name = "interview_type", length = 50, nullable = false)
    private String interviewType; // "Technical Interview", "HR Interview", "Mixed Interview", "Project-Based Interview"

    @Column(name = "difficulty", length = 30, nullable = false)
    private String difficulty; // "Beginner", "Intermediate", "Advanced"

    @Column(name = "technology", length = 100, nullable = false)
    private String technology; // "Core Java", "Advanced Java", "Spring Boot", etc.

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes = 15; // 10, 15, 30, 45

    @Column(name = "status", length = 30, nullable = false)
    private String status = "CONFIGURED"; // CONFIGURED, IN_PROGRESS, PAUSED, COMPLETED, TERMINATED

    @Column(name = "ai_engine_mode", length = 30)
    private String aiEngineMode = "QUESTION_BANK"; // OLLAMA_RAG, QUESTION_BANK

    @Column(name = "ai_model_name", length = 100)
    private String aiModelName;

    @Column(name = "rag_grounded")
    private Boolean ragGrounded = false;

    @Column(name = "target_question_count")
    private Integer targetQuestionCount = 5;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "ended_at")
    private LocalDateTime endedAt;

    @Column(name = "overall_score")
    private Integer overallScore; // 0-100

    @Column(name = "evaluation_summary", columnDefinition = "TEXT")
    private String evaluationSummary;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @OneToMany(mappedBy = "mockInterview", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("questionOrder ASC")
    private List<MockInterviewQuestion> questions = new ArrayList<>();

    @OneToMany(mappedBy = "mockInterview", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<MockInterviewAnswer> answers = new ArrayList<>();

    @OneToOne(mappedBy = "mockInterview", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private MockInterviewEvaluation evaluation;

    public MockInterview() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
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

    public Integer getTargetQuestionCount() {
        return targetQuestionCount;
    }

    public void setTargetQuestionCount(Integer targetQuestionCount) {
        this.targetQuestionCount = targetQuestionCount;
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

    public String getEvaluationSummary() {
        return evaluationSummary;
    }

    public void setEvaluationSummary(String evaluationSummary) {
        this.evaluationSummary = evaluationSummary;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<MockInterviewQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<MockInterviewQuestion> questions) {
        this.questions = questions;
    }

    public List<MockInterviewAnswer> getAnswers() {
        return answers;
    }

    public void setAnswers(List<MockInterviewAnswer> answers) {
        this.answers = answers;
    }

    public MockInterviewEvaluation getEvaluation() {
        return evaluation;
    }

    public void setEvaluation(MockInterviewEvaluation evaluation) {
        this.evaluation = evaluation;
    }
}
