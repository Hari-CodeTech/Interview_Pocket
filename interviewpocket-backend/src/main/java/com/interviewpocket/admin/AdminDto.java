package com.interviewpocket.admin;

import java.time.LocalDateTime;
import java.util.List;

public class AdminDto {

    public static class AdminOverviewResponse {
        public long subjects;
        public long activeSubjects;
        public long modules;
        public long topics;
        public long notes;
        public long approvedNotes;
        public long interviewQuestionsApproved;
        public long interviewQuestionsPending;
        public long quizQuestionsApproved;
        public long quizQuestionsPending;
        public long queryChallenges;
        public long ragChunks;
        public long users;
        public long mockInterviews;
    }

    public static class SubjectRequest {
        public String name;
        public String slug;
        public String description;
        public String icon;
        public String color;
        public Integer displayOrder;
        public Boolean isActive;
    }

    public static class SubjectAdminView {
        public Long id;
        public String name;
        public String slug;
        public String description;
        public String icon;
        public String color;
        public Integer displayOrder;
        public Boolean isActive;
    }

    public static class ModuleRequest {
        public Long subjectId;
        public String title;
        public String slug;
        public String description;
        public String priority;
        public Integer displayOrder;
    }

    public static class ModuleAdminView {
        public Long id;
        public Long subjectId;
        public String subjectName;
        public String title;
        public String slug;
        public String description;
        public String priority;
        public Integer displayOrder;
    }

    public static class TopicRequest {
        public Long subjectId;
        public Long moduleId;
        public String title;
        public String slug;
        public String summary;
        public String difficultyLevel;
        public String priority;
        public Integer displayOrder;
    }

    public static class TopicAdminView {
        public Long id;
        public Long subjectId;
        public String subjectName;
        public Long moduleId;
        public String moduleTitle;
        public String title;
        public String slug;
        public String summary;
        public String difficultyLevel;
        public String priority;
        public Integer displayOrder;
    }

    public static class NoteUpsertRequest {
        public String title;
        public String definition;
        public String simpleExplanation;
        public String whyNeeded;
        public String howItWorks;
        public String importantConcepts;
        public String realWorldExamples;
        public String javaCodeExamples;
        public String internalWorking;
        public String advantagesDisadvantages;
        public String importantDifferences;
        public String commonTrickyQuestions;
        public String interviewReadyAnswer;
        public String quickRevisionPoints;
        public Boolean isApproved;
    }

    public static class QuestionRequest {
        public Long subjectId;
        public Long topicId;
        public String question;
        public String simpleAnswer;
        public String detailedExplanation;
        public String realWorldExample;
        public String memoryTrick;
        public String interviewAnswer;
        public String difficulty;
        public Integer displayOrder;
        public Boolean isFrequentlyAsked;
        public Boolean isImportant;
        public String approvalStatus;
        public String sourceReference;
    }

    public static class QuestionAdminView {
        public Long id;
        public Long subjectId;
        public String subjectName;
        public Long topicId;
        public String topicTitle;
        public String question;
        public String simpleAnswer;
        public String detailedExplanation;
        public String realWorldExample;
        public String memoryTrick;
        public String interviewAnswer;
        public String difficulty;
        public Integer displayOrder;
        public Boolean isFrequentlyAsked;
        public Boolean isImportant;
        public String approvalStatus;
        public String rejectionReason;
        public Boolean generatedByRag;
        public String sourceReference;
    }

    public static class McqOptionPayload {
        public Long id;
        public String optionLabel;
        public String optionText;
        public Boolean isCorrect;
    }

    public static class McqRequest {
        public Long topicId;
        public String questionText;
        public String codeSnippet;
        public String explanation;
        public String hint;
        public String category;
        public String difficulty;
        public String approvalStatus;
        public String sourceReference;
        public List<McqOptionPayload> options;
    }

    public static class McqAdminView {
        public Long id;
        public Long subjectId;
        public String subjectName;
        public Long topicId;
        public String topicTitle;
        public String questionText;
        public String codeSnippet;
        public String explanation;
        public String hint;
        public String category;
        public String difficulty;
        public String approvalStatus;
        public String rejectionReason;
        public Boolean generatedByRag;
        public String sourceReference;
        public List<McqOptionPayload> options;
    }

    public static class QueryChallengeRequest {
        public String slug;
        public String title;
        public String category;
        public String difficulty;
        public String frequencyTag;
        public String challengeType;
        public Boolean orderSensitive;
        public String prompt;
        public String involvedTables;
        public String expectedOutputHint;
        public String starterSql;
        public String referenceSql;
        public String hint;
        public String explanation;
        public Integer displayOrder;
        public Boolean isActive;
    }

    public static class AdminUserView {
        public Long id;
        public String fullName;
        public String email;
        public String username;
        public String role;
        public String learningLevel;
        public LocalDateTime createdAt;
    }
}
