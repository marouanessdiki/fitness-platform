package com.fitness.platform.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "scraping_sources")
public class ScrapingSource {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id = UUID.randomUUID();

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Column(name = "base_url", nullable = false)
    private String baseUrl;

    @Column(name = "article_list_selector")
    private String articleListSelector;

    @Column(name = "article_url_pattern")
    private String articleUrlPattern;

    @Column(nullable = false)
    private String category;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "max_articles_per_run")
    private Integer maxArticlesPerRun = 5;

    @Column(name = "scraping_interval_hours")
    private Integer scrapingIntervalHours = 24;

    @Column(name = "last_scraped_at")
    private LocalDateTime lastScrapedAt;

    @Column(name = "total_articles_scraped")
    private Integer totalArticlesScraped = 0;

    @Column(name = "success_rate")
    private Double successRate = 0.0;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Constructors
    public ScrapingSource() {}

    public ScrapingSource(String name, String baseUrl, String category) {
        this.name = name;
        this.baseUrl = baseUrl;
        this.category = category;
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public String getArticleListSelector() {
        return articleListSelector;
    }

    public void setArticleListSelector(String articleListSelector) {
        this.articleListSelector = articleListSelector;
    }

    public String getArticleUrlPattern() {
        return articleUrlPattern;
    }

    public void setArticleUrlPattern(String articleUrlPattern) {
        this.articleUrlPattern = articleUrlPattern;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public Integer getMaxArticlesPerRun() {
        return maxArticlesPerRun;
    }

    public void setMaxArticlesPerRun(Integer maxArticlesPerRun) {
        this.maxArticlesPerRun = maxArticlesPerRun;
    }

    public Integer getScrapingIntervalHours() {
        return scrapingIntervalHours;
    }

    public void setScrapingIntervalHours(Integer scrapingIntervalHours) {
        this.scrapingIntervalHours = scrapingIntervalHours;
    }

    public LocalDateTime getLastScrapedAt() {
        return lastScrapedAt;
    }

    public void setLastScrapedAt(LocalDateTime lastScrapedAt) {
        this.lastScrapedAt = lastScrapedAt;
    }

    public Integer getTotalArticlesScraped() {
        return totalArticlesScraped;
    }

    public void setTotalArticlesScraped(Integer totalArticlesScraped) {
        this.totalArticlesScraped = totalArticlesScraped;
    }

    public Double getSuccessRate() {
        return successRate;
    }

    public void setSuccessRate(Double successRate) {
        this.successRate = successRate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
