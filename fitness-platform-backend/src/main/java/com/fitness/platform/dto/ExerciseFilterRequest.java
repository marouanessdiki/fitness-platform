package com.fitness.platform.dto;

import com.fitness.platform.entity.Exercise;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseFilterRequest {
    private String searchTerm;
    private Exercise.DifficultyLevel difficultyLevel;
    private UUID muscleGroupId;
    private UUID equipmentId;
    private Boolean isActive;
    private Integer page;
    private Integer size;
    private String sortBy;
    private String sortDirection;
}
