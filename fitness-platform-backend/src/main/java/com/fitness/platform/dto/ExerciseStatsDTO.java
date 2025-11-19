package com.fitness.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseStatsDTO {
    private Long totalActiveExercises;
    private Long totalMuscleGroups;
    private Long totalEquipment;
}
