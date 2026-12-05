package com.interviewpocket.problemsolving;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ProblemSolvingDto {

    public static class CategoryView {
        public Long id;
        public String name;
        public String slug;
        public String description;
        public Integer displayOrder;
        public Boolean isActive;
        public long problemCount;
        public long solvedCount;
    }

    public static class TestCaseView {
        public Long id;
        public String inputData;
        public String expectedOutput;
        public Boolean isSample;
        public String explanation;
        public Integer displayOrder;
    }

    public static class HintView {
        public Long id;
        public Integer hintLevel;
        public String title;
        public String content;
    }

    public static class SolutionView {
        public Long problemId;
        public String bruteForceApproach;
        public String optimizedApproach;
        public String javaSolution;
        public String pythonSolution;
        public String javascriptSolution;
        public String timeComplexity;
        public String spaceComplexity;
        public String dryRun;
    }

    public static class ProblemListItemView {
        public Long id;
        public String title;
        public String slug;
        public String difficulty;
        public Long categoryId;
        public String categoryName;
        public String categorySlug;
        public String status; // SOLVED, ATTEMPTED, UNSOLVED
        public boolean bookmarked;
        public double acceptanceRate;
        public Integer displayOrder;
        public Boolean isActive;
    }

    public static class ProblemDetailView {
        public Long id;
        public String title;
        public String slug;
        public String difficulty;
        public Long categoryId;
        public String categoryName;
        public String categorySlug;
        public String description;
        public String inputFormat;
        public String outputFormat;
        public String constraints;
        public String expectedTimeComplexity;
        public String expectedSpaceComplexity;
        public String supportedLanguages;
        public String starterCodeJava;
        public String starterCodePython;
        public String starterCodeJs;
        public List<TestCaseView> sampleTestCases;
        public long totalTestCasesCount;
        public int totalHintsCount;
        public String userStatus;
        public boolean bookmarked;
        public int hintsUnlocked;
    }

    public static class DailyChallengeView {
        public LocalDate challengeDate;
        public Long problemId;
        public String slug;
        public String title;
        public String difficulty;
        public String categoryName;
        public boolean solvedToday;
    }

    public static class TopicProgressView {
        public Long categoryId;
        public String categoryName;
        public String categorySlug;
        public long total;
        public long solved;
        public long attempted;
        public double accuracyPercentage;
    }

    public static class ActivityDayView {
        public String date;
        public long submissions;
        public long accepted;
    }

    public static class DashboardSummaryView {
        public long totalProblems;
        public long solvedProblems;
        public long attemptedProblems;
        public long unsolvedProblems;
        public long totalSubmissions;
        public long acceptedSubmissions;
        public double accuracyPercentage;
        public int currentStreak;
        public long averageRuntimeMs;
        public DailyChallengeView dailyChallenge;
        public List<DailyChallengeView> previousDailyChallenges;
        public List<ProblemListItemView> recentlySolved;
        public List<ProblemListItemView> recommendedProblems;
        public List<TopicProgressView> topicProgress;
        public long easyTotal;
        public long easySolved;
        public long mediumTotal;
        public long mediumSolved;
        public long hardTotal;
        public long hardSolved;
        public List<String> strongestTopics;
        public List<String> weakestTopics;
        public List<ActivityDayView> weeklyActivity;
        public List<ActivityDayView> monthlyActivity;
    }

    public static class ExecuteCodeRequest {
        public Long problemId;
        public String language; // JAVA, PYTHON, JAVASCRIPT
        public String code;
        public String customInput;
        public Long assessmentId;
    }

    public static class TestCaseResultView {
        public int testNumber;
        public boolean isSample;
        public boolean passed;
        public String input;
        public String expectedOutput;
        public String actualOutput;
        public String errorMessage;
        public long executionTimeMs;
    }

    public static class CodeExecutionResponse {
        public String mode; // RUN, SUBMIT
        public String verdict; // ACCEPTED, WRONG_ANSWER, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, MEMORY_LIMIT_EXCEEDED
        public int passedTestCases;
        public int totalTestCases;
        public long executionTimeMs;
        public long memoryUsageKb;
        public String diagnosticMessage;
        public Long submissionId;
        public List<TestCaseResultView> testResults;
    }

    public static class SubmissionHistoryView {
        public Long id;
        public Long problemId;
        public String problemTitle;
        public String problemSlug;
        public String language;
        public String submittedCode;
        public String verdict;
        public int passedTestCases;
        public int totalTestCases;
        public Long executionTimeMs;
        public Long memoryUsageKb;
        public String diagnosticMessage;
        public LocalDateTime submittedAt;
    }

    public static class AssessmentStartRequest {
        public String assessmentType; // INTERVIEW_MODE, TOPIC_ASSESSMENT
        public String title;
        public String topicSlug;
        public Integer durationMinutes;
        public Integer easyCount;
        public Integer mediumCount;
        public Integer hardCount;
    }

    public static class AssessmentProblemItemView {
        public Long problemId;
        public String title;
        public String slug;
        public String difficulty;
        public String categoryName;
        public int questionOrder;
        public boolean solved;
        public String bestVerdict;
    }

    public static class AssessmentView {
        public Long id;
        public String title;
        public String assessmentType;
        public String topicFilter;
        public int durationMinutes;
        public boolean hintsDisabled;
        public String status;
        public int totalQuestions;
        public int solvedQuestions;
        public double scorePercentage;
        public LocalDateTime startedAt;
        public LocalDateTime expiresAt;
        public LocalDateTime completedAt;
        public List<AssessmentProblemItemView> problems;
    }

    public static class AdminProblemRequest {
        public Long categoryId;
        public String title;
        public String slug;
        public String difficulty;
        public String description;
        public String inputFormat;
        public String outputFormat;
        public String constraints;
        public String expectedTimeComplexity;
        public String expectedSpaceComplexity;
        public String supportedLanguages;
        public String starterCodeJava;
        public String starterCodePython;
        public String starterCodeJs;
        public Integer displayOrder;
        public Boolean isActive;
        public List<TestCaseView> testCases;
        public List<HintView> hints;
        public SolutionView solution;
    }

    public static class AdminProblemDetailView {
        public Long id;
        public Long categoryId;
        public String categoryName;
        public String title;
        public String slug;
        public String difficulty;
        public String description;
        public String inputFormat;
        public String outputFormat;
        public String constraints;
        public String expectedTimeComplexity;
        public String expectedSpaceComplexity;
        public String supportedLanguages;
        public String starterCodeJava;
        public String starterCodePython;
        public String starterCodeJs;
        public Integer displayOrder;
        public Boolean isActive;
        public List<TestCaseView> testCases;
        public List<HintView> hints;
        public SolutionView solution;
    }

    public static class ProblemStatRow {
        public Long problemId;
        public String title;
        public String difficulty;
        public long totalAttempts;
        public long acceptedAttempts;
        public double acceptanceRate;
    }

    public static class AdminAnalyticsView {
        public long totalStudents;
        public long totalProblems;
        public long totalSubmissions;
        public long acceptedSubmissions;
        public double acceptanceRate;
        public List<ProblemStatRow> mostAttemptedProblems;
        public List<ProblemStatRow> mostDifficultProblems;
    }
}
