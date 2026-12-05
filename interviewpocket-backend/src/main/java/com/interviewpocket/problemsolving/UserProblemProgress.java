package com.interviewpocket.problemsolving;

import com.interviewpocket.model.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "user_problem_progress",
    uniqueConstraints = @UniqueConstraint(name = "uk_upp_user_problem", columnNames = {"user_id", "problem_id"}),
    indexes = @Index(name = "idx_upp_user_status", columnList = "user_id, status")
)
public class UserProblemProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false)
    private CodingProblem problem;

    @Column(nullable = false, length = 20)
    private String status = "ATTEMPTED"; // ATTEMPTED, SOLVED

    @Column(name = "attempts_count", nullable = false)
    private Integer attemptsCount = 1;

    @Column(name = "hints_unlocked", nullable = false)
    private Integer hintsUnlocked = 0;

    @Column(name = "first_started_at", updatable = false)
    private LocalDateTime firstStartedAt = LocalDateTime.now();

    @Column(name = "last_attempted_at")
    private LocalDateTime lastAttemptedAt = LocalDateTime.now();

    @Column(name = "solved_at")
    private LocalDateTime solvedAt;

    @Column(name = "best_runtime_ms")
    private Long bestRuntimeMs;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public CodingProblem getProblem() { return problem; }
    public void setProblem(CodingProblem problem) { this.problem = problem; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getAttemptsCount() { return attemptsCount != null ? attemptsCount : 0; }
    public void setAttemptsCount(Integer attemptsCount) { this.attemptsCount = attemptsCount; }

    public Integer getHintsUnlocked() { return hintsUnlocked != null ? hintsUnlocked : 0; }
    public void setHintsUnlocked(Integer hintsUnlocked) { this.hintsUnlocked = hintsUnlocked; }

    public LocalDateTime getFirstStartedAt() { return firstStartedAt; }
    public void setFirstStartedAt(LocalDateTime firstStartedAt) { this.firstStartedAt = firstStartedAt; }

    public LocalDateTime getLastAttemptedAt() { return lastAttemptedAt; }
    public void setLastAttemptedAt(LocalDateTime lastAttemptedAt) { this.lastAttemptedAt = lastAttemptedAt; }

    public LocalDateTime getSolvedAt() { return solvedAt; }
    public void setSolvedAt(LocalDateTime solvedAt) { this.solvedAt = solvedAt; }

    public Long getBestRuntimeMs() { return bestRuntimeMs; }
    public void setBestRuntimeMs(Long bestRuntimeMs) { this.bestRuntimeMs = bestRuntimeMs; }
}
