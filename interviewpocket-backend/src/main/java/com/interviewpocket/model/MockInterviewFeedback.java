package com.interviewpocket.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mock_interview_feedback")
public class MockInterviewFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evaluation_id", nullable = false)
    @JsonIgnore
    private MockInterviewEvaluation evaluation;

    @Column(name = "question_text", nullable = false, columnDefinition = "TEXT")
    private String questionText;

    @Column(name = "student_answer", columnDefinition = "LONGTEXT")
    private String studentAnswer;

    @Column(name = "evaluation_status", length = 50, nullable = false)
    private String evaluationStatus = "PARTIALLY_CORRECT"; // CORRECT, PARTIALLY_CORRECT, INCORRECT, INCOMPLETE

    @Column(name = "critique", columnDefinition = "TEXT")
    private String critique;

    @Column(name = "suggested_improved_answer", columnDefinition = "LONGTEXT")
    private String suggestedImprovedAnswer;

    @Column(name = "communication_note", columnDefinition = "TEXT")
    private String communicationNote;

    @Column(name = "question_type", length = 40)
    private String questionType;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public MockInterviewFeedback() {}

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

    public MockInterviewEvaluation getEvaluation() {
        return evaluation;
    }

    public void setEvaluation(MockInterviewEvaluation evaluation) {
        this.evaluation = evaluation;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getStudentAnswer() {
        return studentAnswer;
    }

    public void setStudentAnswer(String studentAnswer) {
        this.studentAnswer = studentAnswer;
    }

    public String getEvaluationStatus() {
        return evaluationStatus;
    }

    public void setEvaluationStatus(String evaluationStatus) {
        this.evaluationStatus = evaluationStatus;
    }

    public String getCritique() {
        return critique;
    }

    public void setCritique(String critique) {
        this.critique = critique;
    }

    public String getSuggestedImprovedAnswer() {
        return suggestedImprovedAnswer;
    }

    public void setSuggestedImprovedAnswer(String suggestedImprovedAnswer) {
        this.suggestedImprovedAnswer = suggestedImprovedAnswer;
    }

    public String getCommunicationNote() {
        return communicationNote;
    }

    public void setCommunicationNote(String communicationNote) {
        this.communicationNote = communicationNote;
    }

    public String getQuestionType() {
        return questionType;
    }

    public void setQuestionType(String questionType) {
        this.questionType = questionType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
