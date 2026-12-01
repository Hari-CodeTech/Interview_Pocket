package com.interviewpocket.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mock_interview_questions")
public class MockInterviewQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mock_interview_id", nullable = false)
    @JsonIgnore
    private MockInterview mockInterview;

    @Column(name = "question_order", nullable = false)
    private Integer questionOrder = 1;

    @Column(name = "question_type", length = 50, nullable = false)
    private String questionType = "INITIAL"; // INITIAL, FOLLOW_UP, CLARIFICATION, BEHAVIORAL

    @Column(name = "question_text", nullable = false, columnDefinition = "TEXT")
    private String questionText;

    @Column(name = "expected_key_points", columnDefinition = "TEXT")
    private String expectedKeyPoints;

    @Column(name = "category", length = 50)
    private String category = "TECHNICAL"; // TECHNICAL, ARCHITECTURE, PROBLEM_SOLVING, BEHAVIORAL

    @Column(name = "difficulty", length = 30)
    private String difficulty = "INTERMEDIATE";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_question_id")
    @JsonIgnore
    private InterviewQuestion sourceQuestion; // optional link to DB bank question

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public MockInterviewQuestion() {}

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

    public Integer getQuestionOrder() {
        return questionOrder;
    }

    public void setQuestionOrder(Integer questionOrder) {
        this.questionOrder = questionOrder;
    }

    public String getQuestionType() {
        return questionType;
    }

    public void setQuestionType(String questionType) {
        this.questionType = questionType;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getExpectedKeyPoints() {
        return expectedKeyPoints;
    }

    public void setExpectedKeyPoints(String expectedKeyPoints) {
        this.expectedKeyPoints = expectedKeyPoints;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public InterviewQuestion getSourceQuestion() {
        return sourceQuestion;
    }

    public void setSourceQuestion(InterviewQuestion sourceQuestion) {
        this.sourceQuestion = sourceQuestion;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
