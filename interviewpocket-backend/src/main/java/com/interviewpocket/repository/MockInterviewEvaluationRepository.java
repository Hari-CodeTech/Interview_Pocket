package com.interviewpocket.repository;

import com.interviewpocket.model.MockInterview;
import com.interviewpocket.model.MockInterviewEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MockInterviewEvaluationRepository extends JpaRepository<MockInterviewEvaluation, Long> {
    Optional<MockInterviewEvaluation> findByMockInterview(MockInterview mockInterview);
}
