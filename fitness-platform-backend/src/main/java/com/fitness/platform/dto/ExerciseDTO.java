package com.fitness.platform.dto;

import com.fitness.platform.entity.Exercise;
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
public class ExerciseDTO {
    private UUID id;
    private String name;
    private String description;
    private Exercise.DifficultyLevel difficultyLevel;
    private String instructions;
    private String imageUrl;
    private String imageUrl2;
    private String videoUrl;
    private Boolean isActive;
    private List<String> muscleGroups;
    private List<String> equipment;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
