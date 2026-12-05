package com.interviewpocket.problemsolving;

import jakarta.persistence.*;

@Entity
@Table(
    name = "coding_assessment_problems",
    uniqueConstraints = @UniqueConstraint(name = "uk_cap_assess_prob", columnNames = {"assessment_id", "problem_id"})
)
public class CodingAssessmentProblem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assessment_id", nullable = false)
    private CodingAssessment assessment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false)
    private CodingProblem problem;

    @Column(name = "question_order", nullable = false)
    private Integer questionOrder = 1;

    @Column(nullable = false)
    private Boolean solved = false;

    @Column(name = "best_verdict", length = 40)
    private String bestVerdict;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CodingAssessment getAssessment() { return assessment; }
    public void setAssessment(CodingAssessment assessment) { this.assessment = assessment; }

    public CodingProblem getProblem() { return problem; }
    public void setProblem(CodingProblem problem) { this.problem = problem; }

    public Integer getQuestionOrder() { return questionOrder; }
    public void setQuestionOrder(Integer questionOrder) { this.questionOrder = questionOrder; }

    public Boolean getSolved() { return solved != null ? solved : false; }
    public void setSolved(Boolean solved) { this.solved = solved; }

    public String getBestVerdict() { return bestVerdict; }
    public void setBestVerdict(String bestVerdict) { this.bestVerdict = bestVerdict; }
}
