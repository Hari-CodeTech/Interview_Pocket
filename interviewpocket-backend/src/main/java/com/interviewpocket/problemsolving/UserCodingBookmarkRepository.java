package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserCodingBookmarkRepository extends JpaRepository<UserCodingBookmark, Long> {
    List<UserCodingBookmark> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<UserCodingBookmark> findByUserIdAndProblemId(Long userId, Long problemId);
    boolean existsByUserIdAndProblemId(Long userId, Long problemId);
    void deleteByUserIdAndProblemId(Long userId, Long problemId);
    void deleteByProblemId(Long problemId);
}
