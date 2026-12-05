package com.interviewpocket.mysqlsandbox;

import java.util.List;

public class MysqlExecuteResponse {
    private boolean success;
    private String mode;
    private String verdict; // EXECUTED, ACCEPTED, WRONG_ANSWER, SCHEMA_MISMATCH, SQL_ERROR, BLOCKED
    private boolean correct;
    private String message;
    private long executionTimeMs;
    private int rowCount;
    private List<String> columns;
    private List<List<String>> rows;
    private List<String> expectedColumns;
    private List<List<String>> expectedRows;

    public static MysqlExecuteResponse error(String mode, String verdict, String message, long elapsedMs) {
        MysqlExecuteResponse res = new MysqlExecuteResponse();
        res.success = false;
        res.mode = mode;
        res.verdict = verdict;
        res.correct = false;
        res.message = message;
        res.executionTimeMs = elapsedMs;
        res.columns = List.of();
        res.rows = List.of();
        return res;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public String getVerdict() { return verdict; }
    public void setVerdict(String verdict) { this.verdict = verdict; }

    public boolean isCorrect() { return correct; }
    public void setCorrect(boolean correct) { this.correct = correct; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public long getExecutionTimeMs() { return executionTimeMs; }
    public void setExecutionTimeMs(long executionTimeMs) { this.executionTimeMs = executionTimeMs; }

    public int getRowCount() { return rowCount; }
    public void setRowCount(int rowCount) { this.rowCount = rowCount; }

    public List<String> getColumns() { return columns; }
    public void setColumns(List<String> columns) { this.columns = columns; }

    public List<List<String>> getRows() { return rows; }
    public void setRows(List<List<String>> rows) { this.rows = rows; }

    public List<String> getExpectedColumns() { return expectedColumns; }
    public void setExpectedColumns(List<String> expectedColumns) { this.expectedColumns = expectedColumns; }

    public List<List<String>> getExpectedRows() { return expectedRows; }
    public void setExpectedRows(List<List<String>> expectedRows) { this.expectedRows = expectedRows; }
}
