package com.interviewpocket.mysqlsandbox;

import java.util.List;

public class MysqlQueryChallengeDto {
    private Long id;
    private String slug;
    private String title;
    private String category;
    private String difficulty;
    private String frequencyTag;
    private String challengeType; // QUERY or DML
    private boolean orderSensitive;
    private String prompt;
    private List<String> involvedTables;
    private String expectedOutputHint;
    private String starterSql;
    private String referenceSql;
    private String hint;
    private String explanation;

    public MysqlQueryChallengeDto() {}

    public MysqlQueryChallengeDto(Long id, String slug, String title, String category, String difficulty,
                                  String frequencyTag, String challengeType, boolean orderSensitive, String prompt,
                                  List<String> involvedTables, String expectedOutputHint, String starterSql,
                                  String referenceSql, String hint, String explanation) {
        this.id = id;
        this.slug = slug;
        this.title = title;
        this.category = category;
        this.difficulty = difficulty;
        this.frequencyTag = frequencyTag;
        this.challengeType = challengeType;
        this.orderSensitive = orderSensitive;
        this.prompt = prompt;
        this.involvedTables = involvedTables;
        this.expectedOutputHint = expectedOutputHint;
        this.starterSql = starterSql;
        this.referenceSql = referenceSql;
        this.hint = hint;
        this.explanation = explanation;
    }

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public String getTitle() { return title; }
    public String getCategory() { return category; }
    public String getDifficulty() { return difficulty; }
    public String getFrequencyTag() { return frequencyTag; }
    public String getChallengeType() { return challengeType; }
    public boolean isOrderSensitive() { return orderSensitive; }
    public String getPrompt() { return prompt; }
    public List<String> getInvolvedTables() { return involvedTables; }
    public String getExpectedOutputHint() { return expectedOutputHint; }
    public String getStarterSql() { return starterSql; }
    public String getReferenceSql() { return referenceSql; }
    public String getHint() { return hint; }
    public String getExplanation() { return explanation; }
}
