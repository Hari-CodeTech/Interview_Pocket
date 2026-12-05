package com.interviewpocket.problemsolving;

import jakarta.persistence.*;

@Entity
@Table(
    name = "problem_hints",
    indexes = @Index(name = "idx_ph_problem_level", columnList = "problem_id, hint_level")
)
public class ProblemHint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false)
    private CodingProblem problem;

    @Column(name = "hint_level", nullable = false)
    private Integer hintLevel = 1; // 1, 2, 3

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CodingProblem getProblem() { return problem; }
    public void setProblem(CodingProblem problem) { this.problem = problem; }

    public Integer getHintLevel() { return hintLevel != null ? hintLevel : 1; }
    public void setHintLevel(Integer hintLevel) { this.hintLevel = hintLevel; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
