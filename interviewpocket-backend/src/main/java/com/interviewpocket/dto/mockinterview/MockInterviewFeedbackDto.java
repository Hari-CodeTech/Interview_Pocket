package com.interviewpocket.dto.mockinterview;

public class MockInterviewFeedbackDto {
    private Long id;
    private String questionType;
    private String questionText;
    private String studentAnswer;
    private String evaluationStatus; // CORRECT, PARTIALLY_CORRECT, INCOMPLETE, INCORRECT
    private String critique;
    private String suggestedImprovedAnswer;
    private String communicationNote;

    public MockInterviewFeedbackDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getQuestionType() { return questionType; }
    public void setQuestionType(String questionType) { this.questionType = questionType; }

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }

    public String getStudentAnswer() { return studentAnswer; }
    public void setStudentAnswer(String studentAnswer) { this.studentAnswer = studentAnswer; }

    public String getEvaluationStatus() { return evaluationStatus; }
    public void setEvaluationStatus(String evaluationStatus) { this.evaluationStatus = evaluationStatus; }

    public String getCritique() { return critique; }
    public void setCritique(String critique) { this.critique = critique; }

    public String getSuggestedImprovedAnswer() { return suggestedImprovedAnswer; }
    public void setSuggestedImprovedAnswer(String suggestedImprovedAnswer) { this.suggestedImprovedAnswer = suggestedImprovedAnswer; }

    public String getCommunicationNote() { return communicationNote; }
    public void setCommunicationNote(String communicationNote) { this.communicationNote = communicationNote; }
}
