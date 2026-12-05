package com.interviewpocket.mysqlsandbox;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MysqlQueryChallengeRepository extends JpaRepository<MysqlQueryChallenge, Long> {
    List<MysqlQueryChallenge> findByIsActiveTrueOrderByDisplayOrderAscIdAsc();
    List<MysqlQueryChallenge> findAllByOrderByDisplayOrderAscIdAsc();
    Optional<MysqlQueryChallenge> findBySlug(String slug);
}
