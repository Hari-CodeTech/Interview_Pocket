package com.interviewpocket.problemsolving;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CodingProblemRepository extends JpaRepository<CodingProblem, Long> {

    Optional<CodingProblem> findBySlug(String slug);

    List<CodingProblem> findByIsActiveTrueOrderByDisplayOrderAscIdAsc();

    List<CodingProblem> findAllByOrderByDisplayOrderAscIdAsc();

    long countByIsActiveTrue();

    long countByCategoryIdAndIsActiveTrue(Long categoryId);

    @Query("""
        SELECT p FROM CodingProblem p
        JOIN FETCH p.category c
        WHERE p.isActive = true
          AND (:categorySlug IS NULL OR LOWER(c.slug) = LOWER(:categorySlug))
          AND (:difficulty IS NULL OR LOWER(p.difficulty) = LOWER(:difficulty))
          AND (:search IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    List<CodingProblem> findFilteredActive(
        @Param("categorySlug") String categorySlug,
        @Param("difficulty") String difficulty,
        @Param("search") String search
    );

    @Query(
        value = """
            SELECT p FROM CodingProblem p
            JOIN p.category c
            WHERE p.isActive = true
              AND (:categorySlug IS NULL OR LOWER(c.slug) = LOWER(:categorySlug))
              AND (:difficulty IS NULL OR LOWER(p.difficulty) = LOWER(:difficulty))
              AND (:search IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%')))
            """,
        countQuery = """
            SELECT COUNT(p) FROM CodingProblem p
            JOIN p.category c
            WHERE p.isActive = true
              AND (:categorySlug IS NULL OR LOWER(c.slug) = LOWER(:categorySlug))
              AND (:difficulty IS NULL OR LOWER(p.difficulty) = LOWER(:difficulty))
              AND (:search IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%')))
            """
    )
    Page<CodingProblem> findPagedActive(
        @Param("categorySlug") String categorySlug,
        @Param("difficulty") String difficulty,
        @Param("search") String search,
        Pageable pageable
    );
}
