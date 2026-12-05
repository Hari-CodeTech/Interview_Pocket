package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface ProblemSolutionRepository extends JpaRepository<ProblemSolution, Long> {
    Optional<ProblemSolution> findByProblemId(Long problemId);
    void deleteByProblemId(Long problemId);
}
