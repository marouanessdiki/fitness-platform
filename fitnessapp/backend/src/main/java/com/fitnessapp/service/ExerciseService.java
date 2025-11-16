package com.fitnessapp.service;

import com.fitnessapp.entity.Exercise;
import com.fitnessapp.repository.ExerciseRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;

    public ExerciseService(ExerciseRepository exerciseRepository) {
        this.exerciseRepository = exerciseRepository;
    }

    public Page<Exercise> getAllActiveExercises(Pageable pageable) {
        return exerciseRepository.findByIsActiveTrue(pageable);
    }

    public Optional<Exercise> getExerciseById(UUID id) {
        return exerciseRepository.findById(id)
                .filter(Exercise::getIsActive);
    }

    public Page<Exercise> searchExercises(String query, Pageable pageable) {
        return exerciseRepository.findByNameOrDescriptionContainingIgnoreCase(query, pageable);
    }

    public Page<Exercise> getExercisesByDifficultyLevel(Exercise.DifficultyLevel difficultyLevel, Pageable pageable) {
        return exerciseRepository.findByDifficultyLevel(difficultyLevel, pageable);
    }

    public List<Exercise> getExercisesByMuscleGroupName(String muscleGroupName) {
        return exerciseRepository.findByMuscleGroupName(muscleGroupName);
    }

    public List<Exercise> getExercisesByEquipmentName(String equipmentName) {
        return exerciseRepository.findByEquipmentName(equipmentName);
    }

    public List<Exercise.DifficultyLevel> getAllDifficultyLevels() {
        return exerciseRepository.findAllDifficultyLevels();
    }

    public List<Exercise> getAllActiveExercises() {
        return exerciseRepository.findAllActiveExercises();
    }

    @Transactional
    public Exercise createExercise(Exercise exercise) {
        if (exerciseRepository.existsByNameIgnoreCase(exercise.getName())) {
            throw new RuntimeException("Exercise with this name already exists");
        }
        exercise.setIsActive(true);
        return exerciseRepository.save(exercise);
    }

    @Transactional
    public Exercise updateExercise(UUID id, Exercise exerciseDetails) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise not found"));

        exercise.setName(exerciseDetails.getName());
        exercise.setDescription(exerciseDetails.getDescription());
        exercise.setDifficultyLevel(exerciseDetails.getDifficultyLevel());
        exercise.setInstructions(exerciseDetails.getInstructions());
        exercise.setImageUrl(exerciseDetails.getImageUrl());
        exercise.setVideoUrl(exerciseDetails.getVideoUrl());

        return exerciseRepository.save(exercise);
    }

    @Transactional
    public void deleteExercise(UUID id) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise not found"));
        exercise.setIsActive(false);
        exerciseRepository.save(exercise);
    }

    public long getActiveExerciseCount() {
        return exerciseRepository.countActiveExercises();
    }

    public List<Exercise> findByDifficultyLevel(String difficultyLevel) {
        try {
            Exercise.DifficultyLevel level = Exercise.DifficultyLevel.valueOf(difficultyLevel.toUpperCase());
            return exerciseRepository.findByDifficultyLevel(level, Pageable.unpaged()).getContent();
        } catch (IllegalArgumentException e) {
            return List.of();
        }
    }
}