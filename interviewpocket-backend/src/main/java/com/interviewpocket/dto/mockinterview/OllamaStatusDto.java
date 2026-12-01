package com.interviewpocket.dto.mockinterview;

import java.util.List;

public class OllamaStatusDto {
    private Boolean online = false;
    private String configuredModel;
    private String configuredEmbeddingModel;
    private List<String> availableModels;
    private String message;
    private Boolean hardwareReady = false;

    public OllamaStatusDto() {}

    public Boolean getOnline() {
        return online;
    }

    public void setOnline(Boolean online) {
        this.online = online;
    }

    public String getConfiguredModel() {
        return configuredModel;
    }

    public void setConfiguredModel(String configuredModel) {
        this.configuredModel = configuredModel;
    }

    public String getConfiguredEmbeddingModel() {
        return configuredEmbeddingModel;
    }

    public void setConfiguredEmbeddingModel(String configuredEmbeddingModel) {
        this.configuredEmbeddingModel = configuredEmbeddingModel;
    }

    public List<String> getAvailableModels() {
        return availableModels;
    }

    public void setAvailableModels(List<String> availableModels) {
        this.availableModels = availableModels;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Boolean getHardwareReady() {
        return hardwareReady;
    }

    public void setHardwareReady(Boolean hardwareReady) {
        this.hardwareReady = hardwareReady;
    }
}
