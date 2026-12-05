package com.interviewpocket.mysqlsandbox;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mysql_query_challenges")
public class MysqlQueryChallenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String slug;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(nullable = false, length = 30)
    private String difficulty = "Intermediate";

    @Column(name = "frequency_tag", length = 120)
    private String frequencyTag;

    @Column(name = "challenge_type", nullable = false, length = 20)
    private String challengeType = "QUERY"; // QUERY or DML

    @Column(name = "order_sensitive", nullable = false)
    private Boolean orderSensitive = true;

    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String prompt;

    @Column(name = "involved_tables", nullable = false, length = 255)
    private String involvedTables = "employees";

    @Column(name = "expected_output_hint", columnDefinition = "TEXT")
    private String expectedOutputHint;

    @Column(name = "starter_sql", columnDefinition = "LONGTEXT")
    private String starterSql;

    @Column(name = "reference_sql", nullable = false, columnDefinition = "LONGTEXT")
    private String referenceSql;

    @Column(columnDefinition = "TEXT")
    private String hint;

    @Column(columnDefinition = "LONGTEXT")
    private String explanation;

    @Column(name = "display_order")
    private Integer displayOrder = 0;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public String getFrequencyTag() { return frequencyTag; }
    public void setFrequencyTag(String frequencyTag) { this.frequencyTag = frequencyTag; }

    public String getChallengeType() { return challengeType; }
    public void setChallengeType(String challengeType) { this.challengeType = challengeType; }

    public Boolean getOrderSensitive() { return orderSensitive != null ? orderSensitive : true; }
    public void setOrderSensitive(Boolean orderSensitive) { this.orderSensitive = orderSensitive; }

    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }

    public String getInvolvedTables() { return involvedTables; }
    public void setInvolvedTables(String involvedTables) { this.involvedTables = involvedTables; }

    public String getExpectedOutputHint() { return expectedOutputHint; }
    public void setExpectedOutputHint(String expectedOutputHint) { this.expectedOutputHint = expectedOutputHint; }

    public String getStarterSql() { return starterSql; }
    public void setStarterSql(String starterSql) { this.starterSql = starterSql; }

    public String getReferenceSql() { return referenceSql; }
    public void setReferenceSql(String referenceSql) { this.referenceSql = referenceSql; }

    public String getHint() { return hint; }
    public void setHint(String hint) { this.hint = hint; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public Integer getDisplayOrder() { return displayOrder != null ? displayOrder : 0; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }

    public Boolean getIsActive() { return isActive != null ? isActive : true; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
