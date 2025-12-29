package com.companies.rating.dto;

public class CompanyResponse {
    private Long id;
    private String name;
    private String description;
    private Double averageRating;
    private long ratingCount;

    public CompanyResponse() {
    }

    public CompanyResponse(Long id, String name, String description, Double averageRating, long ratingCount) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.averageRating = averageRating;
        this.ratingCount = ratingCount;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public long getRatingCount() {
        return ratingCount;
    }

    public void setRatingCount(long ratingCount) {
        this.ratingCount = ratingCount;
    }
}

