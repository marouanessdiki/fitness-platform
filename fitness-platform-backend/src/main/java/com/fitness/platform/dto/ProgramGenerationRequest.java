package com.fitness.platform.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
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
public class ProgramGenerationRequest {

    @NotBlank(message = "Goal is required")
    private String goal; // MUSCLE_GAIN, WEIGHT_LOSS, STRENGTH, ENDURANCE

    @NotBlank(message = "Experience level is required")
    private String experienceLevel; // BEGINNER, INTERMEDIATE, ADVANCED

    @NotNull(message = "Days per week is required")
    @Min(value = 3, message = "Minimum 3 days per week")
    @Max(value = 6, message = "Maximum 6 days per week")
    private Integer daysPerWeek;

    private List<String> availableEquipment; // List of equipment names

    private List<String> focusAreas; // List of muscle group names

    @Min(value = 30, message = "Minimum session duration is 30 minutes")
    @Max(value = 120, message = "Maximum session duration is 120 minutes")
    private Integer sessionDuration; // In minutes
}
