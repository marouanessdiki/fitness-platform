package com.fitness.platform.dto;

import com.fitness.platform.entity.Exercise;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseCreateRequest {
    @NotBlank(message = "Exercise name is required")
    private String name;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Difficulty level is required")
    private Exercise.DifficultyLevel difficultyLevel;

    private String instructions;
    private String imageUrl;
    private String videoUrl;

    @NotNull(message = "At least one muscle group is required")
    private List<UUID> muscleGroupIds;

    private List<UUID> equipmentIds;
}
