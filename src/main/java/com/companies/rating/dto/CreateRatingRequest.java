package com.companies.rating.dto;

public class CreateRatingRequest {
    private int score;
    private boolean currentEmployee;
    private String comment;
    private String email;

    public CreateRatingRequest() {
    }

    public CreateRatingRequest(int score, boolean currentEmployee, String comment, String email) {
        this.score = score;
        this.currentEmployee = currentEmployee;
        this.comment = comment;
        this.email = email;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public boolean isCurrentEmployee() {
        return currentEmployee;
    }

    public void setCurrentEmployee(boolean currentEmployee) {
        this.currentEmployee = currentEmployee;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
