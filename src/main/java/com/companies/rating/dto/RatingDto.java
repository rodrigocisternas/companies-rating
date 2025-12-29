package com.companies.rating.dto;

import java.time.Instant;

public class RatingDto {
    private Long id;
    private int score;
    private boolean currentEmployee;
    private String comment;
    private Instant createdAt;

    public RatingDto() {
    }

    public RatingDto(Long id, int score, boolean currentEmployee, String comment, Instant createdAt) {
        this.id = id;
        this.score = score;
        this.currentEmployee = currentEmployee;
        this.comment = comment;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
