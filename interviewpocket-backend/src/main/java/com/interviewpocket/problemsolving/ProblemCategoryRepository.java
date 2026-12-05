package com.interviewpocket.problemsolving;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProblemCategoryRepository extends JpaRepository<ProblemCategory, Long> {
    List<ProblemCategory> findByIsActiveTrueOrderByDisplayOrderAscNameAsc();
    List<ProblemCategory> findAllByOrderByDisplayOrderAscNameAsc();
    Optional<ProblemCategory> findBySlug(String slug);
}
