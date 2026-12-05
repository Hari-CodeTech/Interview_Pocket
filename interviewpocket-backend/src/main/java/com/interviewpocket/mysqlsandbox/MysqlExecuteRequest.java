package com.interviewpocket.mysqlsandbox;

public class MysqlExecuteRequest {
    private Long challengeId;
    private String sql;
    private String mode; // RUN or CHECK

    public Long getChallengeId() { return challengeId; }
    public void setChallengeId(Long challengeId) { this.challengeId = challengeId; }

    public String getSql() { return sql; }
    public void setSql(String sql) { this.sql = sql; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }
}
