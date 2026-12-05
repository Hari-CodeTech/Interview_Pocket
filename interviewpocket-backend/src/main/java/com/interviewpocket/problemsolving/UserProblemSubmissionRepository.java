package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserProblemSubmissionRepository extends JpaRepository<UserProblemSubmission, Long> {
    List<UserProblemSubmission> findByUserIdAndProblemIdOrderBySubmittedAtDesc(Long userId, Long problemId);
    List<UserProblemSubmission> findByUserIdOrderBySubmittedAtDesc(Long userId);
    long countByUserId(Long userId);
    long countByUserIdAndVerdict(Long userId, String verdict);
    long countByVerdict(String verdict);
    void deleteByProblemId(Long problemId);

    @Query("""
        SELECT s.problem.id, s.problem.title, s.problem.difficulty, COUNT(s.id),
               SUM(CASE WHEN s.verdict = 'ACCEPTED' THEN 1 ELSE 0 END)
        FROM UserProblemSubmission s
        GROUP BY s.problem.id, s.problem.title, s.problem.difficulty
        ORDER BY COUNT(s.id) DESC
        """)
    List<Object[]> aggregateProblemSubmissionStats();
}
