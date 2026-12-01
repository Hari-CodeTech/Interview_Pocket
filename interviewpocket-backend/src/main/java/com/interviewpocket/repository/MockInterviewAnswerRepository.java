package com.interviewpocket.repository;

import com.interviewpocket.model.MockInterview;
import com.interviewpocket.model.MockInterviewAnswer;
import com.interviewpocket.model.MockInterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MockInterviewAnswerRepository extends JpaRepository<MockInterviewAnswer, Long> {
    List<MockInterviewAnswer> findByMockInterview(MockInterview mockInterview);
    Optional<MockInterviewAnswer> findByMockInterviewAndQuestion(MockInterview mockInterview, MockInterviewQuestion question);
}
