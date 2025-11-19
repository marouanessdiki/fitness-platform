package com.fitness.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionExerciseDTO {
    private UUID id;
    private ExerciseDTO exercise;
    private Integer orderIndex;
    private Integer sets;
    private Integer repsMin;
    private Integer repsMax;
    private Integer restSeconds;
    private String notes;
}
