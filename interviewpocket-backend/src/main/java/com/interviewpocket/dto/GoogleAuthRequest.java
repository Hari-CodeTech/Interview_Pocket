package com.interviewpocket.dto;

public class GoogleAuthRequest {

    private String email;
    private String name;
    private String googleId;
    private String picture;
    private String idToken;
    private String setupToken;
    private String password;

    public GoogleAuthRequest() {}

    public GoogleAuthRequest(String email, String name, String googleId, String picture, String idToken) {
        this.email = email;
        this.name = name;
        this.googleId = googleId;
        this.picture = picture;
        this.idToken = idToken;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getGoogleId() {
        return googleId;
    }

    public void setGoogleId(String googleId) {
        this.googleId = googleId;
    }

    public String getPicture() {
        return picture;
    }

    public void setPicture(String picture) {
        this.picture = picture;
    }

    public String getIdToken() {
        return idToken;
    }

    public void setIdToken(String idToken) {
        this.idToken = idToken;
    }

    public String getSetupToken() {
        return setupToken;
    }

    public void setSetupToken(String setupToken) {
        this.setupToken = setupToken;
    }
}
