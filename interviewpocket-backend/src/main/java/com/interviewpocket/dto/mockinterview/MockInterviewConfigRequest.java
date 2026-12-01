package com.interviewpocket.dto.mockinterview;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class MockInterviewConfigRequest {

    @NotBlank(message = "Job role is required")
    private String jobRole; // "Java Developer", "Full Stack Java Developer", "Frontend Developer", "React Developer", "Backend Developer", "Software Engineer"

    @NotBlank(message = "Experience level is required")
    private String experienceLevel; // "Fresher", "0–1 Year", "1–2 Years"

    @NotBlank(message = "Interview type is required")
    private String interviewType; // "Technical Interview", "HR Interview", "Mixed Interview", "Project-Based Interview"

    @NotBlank(message = "Difficulty is required")
    private String difficulty; // "Beginner", "Intermediate", "Advanced"

    @NotBlank(message = "Technology is required")
    private String technology; // "Core Java", "Advanced Java", "Spring Boot", "Hibernate", "MySQL", "HTML", "CSS", "JavaScript", "React", "DSA"

    @NotNull(message = "Duration in minutes is required")
    private Integer durationMinutes; // 10, 15, 30, 45

    private String selectedModel; // Optional override from available Ollama models

    public MockInterviewConfigRequest() {}

    public String getJobRole() {
        return jobRole;
    }

    public void setJobRole(String jobRole) {
        this.jobRole = jobRole;
    }

    public String getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(String experienceLevel) {
        this.experienceLevel = experienceLevel;
    }

    public String getInterviewType() {
        return interviewType;
    }

    public void setInterviewType(String interviewType) {
        this.interviewType = interviewType;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getTechnology() {
        return technology;
    }

    public void setTechnology(String technology) {
        this.technology = technology;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getSelectedModel() {
        return selectedModel;
    }

    public void setSelectedModel(String selectedModel) {
        this.selectedModel = selectedModel;
    }
}
