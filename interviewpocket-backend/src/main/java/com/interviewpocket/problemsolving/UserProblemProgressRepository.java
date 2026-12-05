package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserProblemProgressRepository extends JpaRepository<UserProblemProgress, Long> {
    Optional<UserProblemProgress> findByUserIdAndProblemId(Long userId, Long problemId);
    List<UserProblemProgress> findByUserId(Long userId);
    List<UserProblemProgress> findTop5ByUserIdAndStatusOrderBySolvedAtDesc(Long userId, String status);
    long countByUserIdAndStatus(Long userId, String status);
    void deleteByProblemId(Long problemId);
}
