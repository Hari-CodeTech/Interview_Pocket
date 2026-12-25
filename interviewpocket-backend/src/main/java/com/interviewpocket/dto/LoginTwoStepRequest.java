package com.interviewpocket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class LoginTwoStepRequest {

    @NotBlank(message = "Two-step session token is required")
    private String twoStepToken;

    @NotBlank(message = "Verification code is required")
    @Pattern(regexp = "^[0-9]{6}$", message = "Verification code must be exactly 6 digits")
    private String otp;

    public LoginTwoStepRequest() {}

    public String getTwoStepToken() { return twoStepToken; }
    public void setTwoStepToken(String twoStepToken) { this.twoStepToken = twoStepToken; }

    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }
}
