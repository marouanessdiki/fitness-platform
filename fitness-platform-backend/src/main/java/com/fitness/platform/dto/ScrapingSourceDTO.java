package com.fitness.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScrapingSourceDTO {
    private UUID id;
    private String name;
    private String baseUrl;
    private String articleListSelector;
    private String articleUrlPattern;
    private String category;
    private Boolean isActive;
    private Integer maxArticlesPerRun;
    private Integer scrapingIntervalHours;
    private LocalDateTime lastScrapedAt;
    private Integer totalArticlesScraped;
    private Double successRate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
