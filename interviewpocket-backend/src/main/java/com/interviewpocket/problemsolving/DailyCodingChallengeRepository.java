package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DailyCodingChallengeRepository extends JpaRepository<DailyCodingChallenge, Long> {
    Optional<DailyCodingChallenge> findByChallengeDate(LocalDate date);
    List<DailyCodingChallenge> findTop14ByOrderByChallengeDateDesc();
    void deleteByProblemId(Long problemId);
}
