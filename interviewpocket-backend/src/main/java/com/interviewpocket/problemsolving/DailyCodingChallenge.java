package com.interviewpocket.problemsolving;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
    name = "daily_coding_challenges",
    uniqueConstraints = @UniqueConstraint(name = "uk_dcc_date", columnNames = "challenge_date")
)
public class DailyCodingChallenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "challenge_date", nullable = false, unique = true)
    private LocalDate challengeDate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false)
    private CodingProblem problem;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getChallengeDate() { return challengeDate; }
    public void setChallengeDate(LocalDate challengeDate) { this.challengeDate = challengeDate; }

    public CodingProblem getProblem() { return problem; }
    public void setProblem(CodingProblem problem) { this.problem = problem; }
}
