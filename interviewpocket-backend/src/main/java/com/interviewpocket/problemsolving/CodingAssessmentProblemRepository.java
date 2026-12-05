package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CodingAssessmentProblemRepository extends JpaRepository<CodingAssessmentProblem, Long> {
    List<CodingAssessmentProblem> findByAssessmentIdOrderByQuestionOrderAsc(Long assessmentId);
    void deleteByProblemId(Long problemId);
}
