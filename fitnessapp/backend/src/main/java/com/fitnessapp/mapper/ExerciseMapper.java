package com.fitnessapp.mapper;

import com.fitnessapp.dto.ExerciseDTO;
import com.fitnessapp.entity.Exercise;
import org.springframework.stereotype.Component;

@Component
public class ExerciseMapper {

    public ExerciseDTO toDTO(Exercise exercise) {
        if (exercise == null) {
            return null;
        }

        ExerciseDTO dto = new ExerciseDTO();
        dto.setId(exercise.getId());
        dto.setName(exercise.getName());
        dto.setDescription(exercise.getDescription());
        dto.setDifficultyLevel(exercise.getDifficultyLevel());
        dto.setInstructions(exercise.getInstructions());
        dto.setImageUrl(exercise.getImageUrl());
        dto.setVideoUrl(exercise.getVideoUrl());
        dto.setIsActive(exercise.getIsActive());
        dto.setMuscleGroups(exercise.getMuscleGroupNames());
        dto.setEquipment(exercise.getEquipmentNames());
        dto.setCreatedAt(exercise.getCreatedAt());
        dto.setUpdatedAt(exercise.getUpdatedAt());

        return dto;
    }
}
