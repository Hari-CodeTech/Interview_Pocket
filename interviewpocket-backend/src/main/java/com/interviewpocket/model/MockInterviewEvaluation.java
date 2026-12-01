package com.interviewpocket.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "mock_interview_evaluations")
public class MockInterviewEvaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mock_interview_id", nullable = false, unique = true)
    @JsonIgnore
    private MockInterview mockInterview;

    @Column(name = "evaluation_mode", length = 40)
    private String evaluationMode = "OLLAMA_AI"; // OLLAMA_AI, REFERENCE_RUBRIC

    @Column(name = "overall_score", nullable = false)
    private Integer overallScore = 0; // 0-100

    @Column(name = "technical_knowledge_score")
    private Integer technicalKnowledgeScore = 0; // 0-100

    @Column(name = "concept_clarity_score")
    private Integer conceptClarityScore = 0; // 0-100

    @Column(name = "answer_relevance_score")
    private Integer answerRelevanceScore = 0; // 0-100

    @Column(name = "communication_clarity_score")
    private Integer communicationClarityScore = 0; // 0-100

    @Column(name = "problem_solving_score")
    private Integer problemSolvingScore = 0; // 0-100

    @Column(name = "summary", columnDefinition = "LONGTEXT")
    private String summary;

    @Column(name = "key_strengths", columnDefinition = "TEXT")
    private String keyStrengths; // JSON string or bullet points

    @Column(name = "areas_for_improvement", columnDefinition = "TEXT")
    private String areasForImprovement; // JSON string or bullet points

    @Column(name = "recommended_revision_topics", columnDefinition = "TEXT")
    private String recommendedRevisionTopics; // JSON string or bullet points

    @OneToMany(mappedBy = "evaluation", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<MockInterviewFeedback> feedbacks = new ArrayList<>();

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public MockInterviewEvaluation() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public MockInterview getMockInterview() {
        return mockInterview;
    }

    public void setMockInterview(MockInterview mockInterview) {
        this.mockInterview = mockInterview;
    }

    public String getEvaluationMode() {
        return evaluationMode;
    }

    public void setEvaluationMode(String evaluationMode) {
        this.evaluationMode = evaluationMode;
    }

    public Integer getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }

    public Integer getTechnicalKnowledgeScore() {
        return technicalKnowledgeScore;
    }

    public void setTechnicalKnowledgeScore(Integer technicalKnowledgeScore) {
        this.technicalKnowledgeScore = technicalKnowledgeScore;
    }

    public Integer getConceptClarityScore() {
        return conceptClarityScore;
    }

    public void setConceptClarityScore(Integer conceptClarityScore) {
        this.conceptClarityScore = conceptClarityScore;
    }

    public Integer getAnswerRelevanceScore() {
        return answerRelevanceScore;
    }

    public void setAnswerRelevanceScore(Integer answerRelevanceScore) {
        this.answerRelevanceScore = answerRelevanceScore;
    }

    public Integer getCommunicationClarityScore() {
        return communicationClarityScore;
    }

    public void setCommunicationClarityScore(Integer communicationClarityScore) {
        this.communicationClarityScore = communicationClarityScore;
    }

    public Integer getProblemSolvingScore() {
        return problemSolvingScore;
    }

    public void setProblemSolvingScore(Integer problemSolvingScore) {
        this.problemSolvingScore = problemSolvingScore;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getKeyStrengths() {
        return keyStrengths;
    }

    public void setKeyStrengths(String keyStrengths) {
        this.keyStrengths = keyStrengths;
    }

    public String getAreasForImprovement() {
        return areasForImprovement;
    }

    public void setAreasForImprovement(String areasForImprovement) {
        this.areasForImprovement = areasForImprovement;
    }

    public String getRecommendedRevisionTopics() {
        return recommendedRevisionTopics;
    }

    public void setRecommendedRevisionTopics(String recommendedRevisionTopics) {
        this.recommendedRevisionTopics = recommendedRevisionTopics;
    }

    public List<MockInterviewFeedback> getFeedbacks() {
        return feedbacks;
    }

    public void setFeedbacks(List<MockInterviewFeedback> feedbacks) {
        this.feedbacks = feedbacks;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
