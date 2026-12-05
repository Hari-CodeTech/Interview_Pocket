package com.interviewpocket.problemsolving;

import jakarta.persistence.*;

@Entity
@Table(name = "problem_solutions")
public class ProblemSolution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false, unique = true)
    private CodingProblem problem;

    @Column(name = "brute_force_approach", nullable = false, columnDefinition = "LONGTEXT")
    private String bruteForceApproach;

    @Column(name = "optimized_approach", nullable = false, columnDefinition = "LONGTEXT")
    private String optimizedApproach;

    @Column(name = "java_solution", nullable = false, columnDefinition = "LONGTEXT")
    private String javaSolution;

    @Column(name = "python_solution", nullable = false, columnDefinition = "LONGTEXT")
    private String pythonSolution;

    @Column(name = "javascript_solution", nullable = false, columnDefinition = "LONGTEXT")
    private String javascriptSolution;

    @Column(name = "time_complexity", nullable = false, length = 100)
    private String timeComplexity;

    @Column(name = "space_complexity", nullable = false, length = 100)
    private String spaceComplexity;

    @Column(name = "dry_run", nullable = false, columnDefinition = "LONGTEXT")
    private String dryRun;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CodingProblem getProblem() { return problem; }
    public void setProblem(CodingProblem problem) { this.problem = problem; }

    public String getBruteForceApproach() { return bruteForceApproach; }
    public void setBruteForceApproach(String bruteForceApproach) { this.bruteForceApproach = bruteForceApproach; }

    public String getOptimizedApproach() { return optimizedApproach; }
    public void setOptimizedApproach(String optimizedApproach) { this.optimizedApproach = optimizedApproach; }

    public String getJavaSolution() { return javaSolution; }
    public void setJavaSolution(String javaSolution) { this.javaSolution = javaSolution; }

    public String getPythonSolution() { return pythonSolution; }
    public void setPythonSolution(String pythonSolution) { this.pythonSolution = pythonSolution; }

    public String getJavascriptSolution() { return javascriptSolution; }
    public void setJavascriptSolution(String javascriptSolution) { this.javascriptSolution = javascriptSolution; }

    public String getTimeComplexity() { return timeComplexity; }
    public void setTimeComplexity(String timeComplexity) { this.timeComplexity = timeComplexity; }

    public String getSpaceComplexity() { return spaceComplexity; }
    public void setSpaceComplexity(String spaceComplexity) { this.spaceComplexity = spaceComplexity; }

    public String getDryRun() { return dryRun; }
    public void setDryRun(String dryRun) { this.dryRun = dryRun; }
}
