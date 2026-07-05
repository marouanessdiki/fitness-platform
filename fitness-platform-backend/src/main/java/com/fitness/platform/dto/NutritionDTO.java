package com.fitness.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for nutrition plan calculations
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NutritionDTO {

    private int tdee;
    private int targetCalories;
    private MacroDTO protein;
    private MacroDTO carbs;
    private MacroDTO fats;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MacroDTO {
        private double grams;
        private int calories;
        private int percentage;
    }
}
