package com.interviewpocket.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mock_interview_answers")
public class MockInterviewAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mock_interview_id", nullable = false)
    @JsonIgnore
    private MockInterview mockInterview;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private MockInterviewQuestion question;

    @Column(name = "student_answer_text", nullable = false, columnDefinition = "LONGTEXT")
    private String studentAnswerText;

    @Column(name = "input_method", length = 30, nullable = false)
    private String inputMethod = "TEXT"; // "VOICE", "TEXT"

    @Column(name = "time_taken_seconds")
    private Integer timeTakenSeconds = 0;

    @Column(name = "relevance_score")
    private Integer relevanceScore; // 0-100

    @Column(name = "technical_accuracy_score")
    private Integer technicalAccuracyScore; // 0-100

    @Column(name = "completeness_score")
    private Integer completenessScore; // 0-100

    @Column(name = "feedback", columnDefinition = "TEXT")
    private String feedback;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public MockInterviewAnswer() {}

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

    public MockInterviewQuestion getQuestion() {
        return question;
    }

    public void setQuestion(MockInterviewQuestion question) {
        this.question = question;
    }

    public String getStudentAnswerText() {
        return studentAnswerText;
    }

    public void setStudentAnswerText(String studentAnswerText) {
        this.studentAnswerText = studentAnswerText;
    }

    public String getInputMethod() {
        return inputMethod;
    }

    public void setInputMethod(String inputMethod) {
        this.inputMethod = inputMethod;
    }

    public Integer getTimeTakenSeconds() {
        return timeTakenSeconds;
    }

    public void setTimeTakenSeconds(Integer timeTakenSeconds) {
        this.timeTakenSeconds = timeTakenSeconds;
    }

    public Integer getRelevanceScore() {
        return relevanceScore;
    }

    public void setRelevanceScore(Integer relevanceScore) {
        this.relevanceScore = relevanceScore;
    }

    public Integer getTechnicalAccuracyScore() {
        return technicalAccuracyScore;
    }

    public void setTechnicalAccuracyScore(Integer technicalAccuracyScore) {
        this.technicalAccuracyScore = technicalAccuracyScore;
    }

    public Integer getCompletenessScore() {
        return completenessScore;
    }

    public void setCompletenessScore(Integer completenessScore) {
        this.completenessScore = completenessScore;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
