package com.fitness.platform.dto;

import com.fitness.platform.entity.ExerciseScrapingSource;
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
public class ExerciseScrapingSourceDTO {

    private UUID id;
    private String name;
    private String baseUrl;
    private String description;
    private boolean isActive;
    private ExerciseScrapingSource.SourceType sourceType;

    // HTML scraping selectors
    private String exerciseListSelector;
    private String exerciseNameSelector;
    private String exerciseDescriptionSelector;
    private String exerciseInstructionsSelector;
    private String exerciseImageSelector;
    private String exerciseVideoSelector;
    private String muscleGroupSelector;
    private String equipmentSelector;
    private String difficultySelector;
    private int crawlDelaySeconds;
    private int maxExercisesPerScrape;

    // JSON field mappings
    private String jsonNameField;
    private String jsonDescriptionField;
    private String jsonInstructionsField;
    private String jsonImageField;
    private String jsonVideoField;
    private String jsonMuscleGroupsField;
    private String jsonEquipmentField;
    private String jsonDifficultyField;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime lastScrapedAt;
}
