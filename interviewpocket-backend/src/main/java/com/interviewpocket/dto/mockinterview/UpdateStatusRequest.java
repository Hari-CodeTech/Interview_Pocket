package com.interviewpocket.dto.mockinterview;

import jakarta.validation.constraints.NotBlank;

public class UpdateStatusRequest {

    @NotBlank(message = "Status is required")
    private String status; // "IN_PROGRESS", "PAUSED", "COMPLETED", "TERMINATED"

    public UpdateStatusRequest() {}

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
