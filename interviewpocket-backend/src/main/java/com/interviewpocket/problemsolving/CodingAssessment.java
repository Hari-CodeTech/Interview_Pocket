package com.interviewpocket.problemsolving;

import com.interviewpocket.model.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "coding_assessments",
    indexes = @Index(name = "idx_ca_user_status", columnList = "user_id, status")
)
public class CodingAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(name = "assessment_type", nullable = false, length = 50)
    private String assessmentType; // INTERVIEW_MODE, TOPIC_ASSESSMENT

    @Column(name = "topic_filter", length = 80)
    private String topicFilter;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes = 30;

    @Column(name = "hints_disabled", nullable = false)
    private Boolean hintsDisabled = true;

    @Column(nullable = false, length = 20)
    private String status = "IN_PROGRESS"; // IN_PROGRESS, COMPLETED, EXPIRED

    @Column(name = "total_questions", nullable = false)
    private Integer totalQuestions = 3;

    @Column(name = "solved_questions", nullable = false)
    private Integer solvedQuestions = 0;

    @Column(name = "score_percentage")
    private Double scorePercentage = 0.0;

    @Column(name = "started_at", updatable = false)
    private LocalDateTime startedAt = LocalDateTime.now();

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getAssessmentType() { return assessmentType; }
    public void setAssessmentType(String assessmentType) { this.assessmentType = assessmentType; }

    public String getTopicFilter() { return topicFilter; }
    public void setTopicFilter(String topicFilter) { this.topicFilter = topicFilter; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }

    public Boolean getHintsDisabled() { return hintsDisabled != null ? hintsDisabled : true; }
    public void setHintsDisabled(Boolean hintsDisabled) { this.hintsDisabled = hintsDisabled; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }

    public Integer getSolvedQuestions() { return solvedQuestions != null ? solvedQuestions : 0; }
    public void setSolvedQuestions(Integer solvedQuestions) { this.solvedQuestions = solvedQuestions; }

    public Double getScorePercentage() { return scorePercentage != null ? scorePercentage : 0.0; }
    public void setScorePercentage(Double scorePercentage) { this.scorePercentage = scorePercentage; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
