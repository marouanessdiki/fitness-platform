package com.fitness.platform.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArticleRequest {
    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Content is required")
    private String content;

    private String summary;
    private String sourceUrl;
    private String author;
    private LocalDateTime publishedDate;
    private String imageUrl;
    private String category;
    private List<String> tags;
    private Integer readTimeMinutes;
    private Boolean isFeatured;
    private Boolean isPublished;
}
