package com.interviewpocket.dto.mockinterview;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class SubmitAnswerRequest {

    @NotNull(message = "Question ID is required")
    private Long questionId;

    @NotBlank(message = "Answer text cannot be blank")
    private String studentAnswerText;

    private String inputMethod = "TEXT"; // "VOICE", "TEXT"

    private Integer timeTakenSeconds = 0;

    public SubmitAnswerRequest() {}

    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public String getStudentAnswerText() {
        return studentAnswerText;
    }

    public void setStudentAnswerText(String studentAnswerText) {
        this.studentAnswerText = studentAnswerText;
    }

    public String getInputMethod() {
        return inputMethod;
    }

    public void setInputMethod(String inputMethod) {
        this.inputMethod = inputMethod;
    }

    public Integer getTimeTakenSeconds() {
        return timeTakenSeconds;
    }

    public void setTimeTakenSeconds(Integer timeTakenSeconds) {
        this.timeTakenSeconds = timeTakenSeconds;
    }
}
