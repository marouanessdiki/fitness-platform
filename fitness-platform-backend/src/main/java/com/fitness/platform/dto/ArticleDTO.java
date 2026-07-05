package com.fitness.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArticleDTO {
    private UUID id;
    private String title;
    private String content;
    private String summary;
    private String sourceUrl;
    private String author;
    private LocalDateTime publishedDate;
    private String imageUrl;
    private String category;
    private List<String> tags; // Converted from comma-separated string
    private Integer readTimeMinutes;
    private Boolean isFeatured;
    private Boolean isPublished;
    private Integer viewsCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime scrapedAt;
}
