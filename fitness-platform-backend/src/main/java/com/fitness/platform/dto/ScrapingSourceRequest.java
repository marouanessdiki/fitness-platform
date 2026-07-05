package com.fitness.platform.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScrapingSourceRequest {
    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Base URL is required")
    private String baseUrl;

    private String articleListSelector;
    private String articleUrlPattern;

    @NotBlank(message = "Category is required")
    private String category;

    @NotNull
    @Builder.Default
    private Boolean isActive = true;

    @Min(value = 1, message = "Max articles must be at least 1")
    @Builder.Default
    private Integer maxArticlesPerRun = 5;

    @Min(value = 1, message = "Interval must be at least 1 hour")
    @Builder.Default
    private Integer scrapingIntervalHours = 24;
}
