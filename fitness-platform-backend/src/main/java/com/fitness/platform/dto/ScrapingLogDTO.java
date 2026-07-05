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
public class ScrapingLogDTO {
    private UUID id;
    private UUID sourceId;
    private String sourceName;
    private String status;
    private Integer articlesFound;
    private Integer articlesSaved;
    private Integer articlesSkipped;
    private String errorMessage;
    private Long executionTimeSeconds;
    private LocalDateTime createdAt;
}
