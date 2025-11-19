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
public class WorkoutProgramDTO {
    private UUID id;
    private String name;
    private String description;
    private String goal;
    private Integer durationWeeks;
    private Integer daysPerWeek;
    private String splitType;
    private String difficultyLevel;
    private List<WorkoutSessionDTO> sessions;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
