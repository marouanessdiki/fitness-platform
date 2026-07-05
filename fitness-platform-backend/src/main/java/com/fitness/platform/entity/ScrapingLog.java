package com.fitness.platform.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "scraping_logs")
public class ScrapingLog {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id = UUID.randomUUID();

    @ManyToOne
    @JoinColumn(name = "source_id")
    private ScrapingSource source;

    @Column(name = "status", nullable = false)
    private String status; // SUCCESS, FAILED, PARTIAL

    @Column(name = "articles_found")
    private Integer articlesFound = 0;

    @Column(name = "articles_saved")
    private Integer articlesSaved = 0;

    @Column(name = "articles_skipped")
    private Integer articlesSkipped = 0;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "execution_time_seconds")
    private Long executionTimeSeconds;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // Constructors
    public ScrapingLog() {}

    public ScrapingLog(ScrapingSource source, String status) {
        this.source = source;
        this.status = status;
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public ScrapingSource getSource() {
        return source;
    }

    public void setSource(ScrapingSource source) {
        this.source = source;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getArticlesFound() {
        return articlesFound;
    }

    public void setArticlesFound(Integer articlesFound) {
        this.articlesFound = articlesFound;
    }

    public Integer getArticlesSaved() {
        return articlesSaved;
    }

    public void setArticlesSaved(Integer articlesSaved) {
        this.articlesSaved = articlesSaved;
    }

    public Integer getArticlesSkipped() {
        return articlesSkipped;
    }

    public void setArticlesSkipped(Integer articlesSkipped) {
        this.articlesSkipped = articlesSkipped;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }

    public Long getExecutionTimeSeconds() {
        return executionTimeSeconds;
    }

    public void setExecutionTimeSeconds(Long executionTimeSeconds) {
        this.executionTimeSeconds = executionTimeSeconds;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
