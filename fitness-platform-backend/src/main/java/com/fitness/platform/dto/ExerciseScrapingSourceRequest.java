package com.fitness.platform.dto;

import com.fitness.platform.entity.ExerciseScrapingSource;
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
public class ExerciseScrapingSourceRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Base URL is required")
    private String baseUrl;

    private String description;

    @Builder.Default
    private boolean isActive = true;

    @Builder.Default
    @NotNull(message = "Source type is required")
    private ExerciseScrapingSource.SourceType sourceType = ExerciseScrapingSource.SourceType.HTML;

    // HTML scraping selectors (required only for HTML sources)
    private String exerciseListSelector;

    private String exerciseNameSelector;
    private String exerciseDescriptionSelector;
    private String exerciseInstructionsSelector;
    private String exerciseImageSelector;
    private String exerciseVideoSelector;
    private String muscleGroupSelector;
    private String equipmentSelector;
    private String difficultySelector;

    @Builder.Default
    @Min(value = 1, message = "Crawl delay must be at least 1 second")
    private int crawlDelaySeconds = 5;

    @Builder.Default
    @Min(value = 1, message = "Max exercises must be at least 1")
    private int maxExercisesPerScrape = 50;

    // JSON field mappings (required only for JSON sources)
    private String jsonNameField;
    private String jsonDescriptionField;
    private String jsonInstructionsField;
    private String jsonImageField;
    private String jsonVideoField;
    private String jsonMuscleGroupsField;
    private String jsonEquipmentField;
    private String jsonDifficultyField;
}
