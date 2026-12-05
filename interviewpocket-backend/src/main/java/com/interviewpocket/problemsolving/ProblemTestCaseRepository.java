package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProblemTestCaseRepository extends JpaRepository<ProblemTestCase, Long> {
    List<ProblemTestCase> findByProblemIdOrderByDisplayOrderAscIdAsc(Long problemId);
    List<ProblemTestCase> findByProblemIdAndIsSampleTrueOrderByDisplayOrderAscIdAsc(Long problemId);
    long countByProblemId(Long problemId);
    void deleteByProblemId(Long problemId);
}
