package com.interviewpocket.repository;

import com.interviewpocket.model.MockInterviewEvaluation;
import com.interviewpocket.model.MockInterviewFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MockInterviewFeedbackRepository extends JpaRepository<MockInterviewFeedback, Long> {
    List<MockInterviewFeedback> findByEvaluation(MockInterviewEvaluation evaluation);
}
