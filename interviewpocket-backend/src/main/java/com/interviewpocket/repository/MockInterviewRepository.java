package com.interviewpocket.repository;

import com.interviewpocket.model.MockInterview;
import com.interviewpocket.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MockInterviewRepository extends JpaRepository<MockInterview, Long> {
    List<MockInterview> findByUserOrderByCreatedAtDesc(User user);
    Optional<MockInterview> findByIdAndUser(Long id, User user);
    Long countByUser(User user);
}
