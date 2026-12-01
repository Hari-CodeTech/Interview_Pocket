package com.interviewpocket.dto.mockinterview;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class MockInterviewAnalyticsDto {

    public static class RecentScorePoint {
        private Long interviewId;
        private String jobRole;
        private String technology;
        private Integer overallScore;
        private Integer technicalScore;
        private Integer communicationScore;
        private String evaluationMode;
        private LocalDateTime createdAt;

        public RecentScorePoint() {}

        public Long getInterviewId() { return interviewId; }
        public void setInterviewId(Long interviewId) { this.interviewId = interviewId; }
        public String getJobRole() { return jobRole; }
        public void setJobRole(String jobRole) { this.jobRole = jobRole; }
        public String getTechnology() { return technology; }
        public void setTechnology(String technology) { this.technology = technology; }
        public Integer getOverallScore() { return overallScore; }
        public void setOverallScore(Integer overallScore) { this.overallScore = overallScore; }
        public Integer getTechnicalScore() { return technicalScore; }
        public void setTechnicalScore(Integer technicalScore) { this.technicalScore = technicalScore; }
        public Integer getCommunicationScore() { return communicationScore; }
        public void setCommunicationScore(Integer communicationScore) { this.communicationScore = communicationScore; }
        public String getEvaluationMode() { return evaluationMode; }
        public void setEvaluationMode(String evaluationMode) { this.evaluationMode = evaluationMode; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class TechnologyBreakdown {
        private String technology;
        private Integer sessionCount;
        private Integer averageScore;

        public TechnologyBreakdown() {}

        public TechnologyBreakdown(String technology, Integer sessionCount, Integer averageScore) {
            this.technology = technology;
            this.sessionCount = sessionCount;
            this.averageScore = averageScore;
        }

        public String getTechnology() { return technology; }
        public void setTechnology(String technology) { this.technology = technology; }
        public Integer getSessionCount() { return sessionCount; }
        public void setSessionCount(Integer sessionCount) { this.sessionCount = sessionCount; }
        public Integer getAverageScore() { return averageScore; }
        public void setAverageScore(Integer averageScore) { this.averageScore = averageScore; }
    }

    private Long totalInterviews = 0L;
    private Long completedInterviews = 0L;
    private Integer totalQuestionsAnswered = 0;
    private Integer averageOverallScore = 0;
    private Integer averageTechnicalScore = 0;
    private Integer averageCommunicationScore = 0;
    private Integer bestScore = 0;
    private List<RecentScorePoint> recentScores = new ArrayList<>();
    private List<TechnologyBreakdown> technologyStats = new ArrayList<>();

    public MockInterviewAnalyticsDto() {}

    public Long getTotalInterviews() { return totalInterviews; }
    public void setTotalInterviews(Long totalInterviews) { this.totalInterviews = totalInterviews; }

    public Long getCompletedInterviews() { return completedInterviews; }
    public void setCompletedInterviews(Long completedInterviews) { this.completedInterviews = completedInterviews; }

    public Integer getTotalQuestionsAnswered() { return totalQuestionsAnswered; }
    public void setTotalQuestionsAnswered(Integer totalQuestionsAnswered) { this.totalQuestionsAnswered = totalQuestionsAnswered; }

    public Integer getAverageOverallScore() { return averageOverallScore; }
    public void setAverageOverallScore(Integer averageOverallScore) { this.averageOverallScore = averageOverallScore; }

    public Integer getAverageTechnicalScore() { return averageTechnicalScore; }
    public void setAverageTechnicalScore(Integer averageTechnicalScore) { this.averageTechnicalScore = averageTechnicalScore; }

    public Integer getAverageCommunicationScore() { return averageCommunicationScore; }
    public void setAverageCommunicationScore(Integer averageCommunicationScore) { this.averageCommunicationScore = averageCommunicationScore; }

    public Integer getBestScore() { return bestScore; }
    public void setBestScore(Integer bestScore) { this.bestScore = bestScore; }

    public List<RecentScorePoint> getRecentScores() { return recentScores; }
    public void setRecentScores(List<RecentScorePoint> recentScores) { this.recentScores = recentScores; }

    public List<TechnologyBreakdown> getTechnologyStats() { return technologyStats; }
    public void setTechnologyStats(List<TechnologyBreakdown> technologyStats) { this.technologyStats = technologyStats; }
}
