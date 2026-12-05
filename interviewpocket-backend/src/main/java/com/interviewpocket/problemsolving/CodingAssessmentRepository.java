package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CodingAssessmentRepository extends JpaRepository<CodingAssessment, Long> {
    List<CodingAssessment> findByUserIdOrderByStartedAtDesc(Long userId);
    Optional<CodingAssessment> findByIdAndUserId(Long id, Long userId);
}
