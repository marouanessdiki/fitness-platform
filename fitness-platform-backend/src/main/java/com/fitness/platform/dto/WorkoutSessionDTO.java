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
public class WorkoutSessionDTO {
    private UUID id;
    private Integer dayOfWeek; // 1-7 (Monday-Sunday)
    private String name; // "Push Day", "Pull Day", etc.
    private String focus; // "Chest, Shoulders, Triceps"
    private Integer estimatedDurationMinutes;
    private List<SessionExerciseDTO> exercises;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
