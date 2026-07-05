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
public class ExerciseScrapingLogDTO {

    private UUID id;
    private UUID sourceId;
    private String sourceName;
    private String status;
    private int exercisesFound;
    private int exercisesSaved;
    private int exercisesSkipped;
    private String errorMessage;
    private long executionTimeSeconds;
    private LocalDateTime createdAt;
}
