package com.interviewpocket.repository;

import com.interviewpocket.model.MockInterview;
import com.interviewpocket.model.MockInterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MockInterviewQuestionRepository extends JpaRepository<MockInterviewQuestion, Long> {
    List<MockInterviewQuestion> findByMockInterviewOrderByQuestionOrderAsc(MockInterview mockInterview);
    Optional<MockInterviewQuestion> findByIdAndMockInterview(Long id, MockInterview mockInterview);
    Long countByMockInterview(MockInterview mockInterview);
}
