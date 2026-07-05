package com.fitness.platform.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ManualProgramRequest {
    @NotBlank(message = "Program name is required")
    private String name;

    private String description;

    @NotBlank(message = "Goal is required")
    private String goal; // MUSCLE_GAIN, WEIGHT_LOSS, STRENGTH, ENDURANCE

    @NotNull(message = "Duration in weeks is required")
    @Min(value = 1, message = "Duration must be at least 1 week")
    private Integer durationWeeks;

    @NotNull(message = "Days per week is required")
    @Min(value = 1, message = "Days per week must be at least 1")
    private Integer daysPerWeek;

    @NotBlank(message = "Split type is required")
    private String splitType; // FULL_BODY, UPPER_LOWER, PUSH_PULL_LEGS, CUSTOM

    @NotBlank(message = "Difficulty level is required")
    private String difficultyLevel; // BEGINNER, INTERMEDIATE, ADVANCED

    @Valid
    @NotEmpty(message = "At least one session is required")
    private List<ManualSessionRequest> sessions;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ManualSessionRequest {
        @NotNull(message = "Day of week is required")
        @Min(value = 1, message = "Day of week must be between 1-7")
        private Integer dayOfWeek;

        @NotBlank(message = "Session name is required")
        private String name;

        @NotBlank(message = "Session type is required")
        private String sessionType; // PUSH, PULL, LEGS, UPPER, LOWER, FULL_BODY, CARDIO, CUSTOM

        private String description;

        @NotNull(message = "Estimated duration is required")
        @Min(value = 10, message = "Session duration must be at least 10 minutes")
        private Integer estimatedDurationMinutes;

        @Valid
        @NotEmpty(message = "At least one exercise is required per session")
        private List<ManualExerciseRequest> exercises;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ManualExerciseRequest {
        @NotBlank(message = "Exercise ID is required")
        private String exerciseId;

        @NotNull(message = "Order index is required")
        @Min(value = 0, message = "Order index must be positive")
        private Integer orderIndex;

        @NotNull(message = "Sets are required")
        @Min(value = 1, message = "Sets must be at least 1")
        private Integer sets;

        @NotNull(message = "Minimum reps are required")
        @Min(value = 1, message = "Reps must be at least 1")
        private Integer repsMin;

        @NotNull(message = "Maximum reps are required")
        @Min(value = 1, message = "Reps must be at least 1")
        private Integer repsMax;

        @NotNull(message = "Rest seconds are required")
        @Min(value = 0, message = "Rest must be positive")
        private Integer restSeconds;

        private String notes;
    }
}
