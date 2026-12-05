package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProblemHintRepository extends JpaRepository<ProblemHint, Long> {
    List<ProblemHint> findByProblemIdOrderByHintLevelAsc(Long problemId);
    void deleteByProblemId(Long problemId);
}
