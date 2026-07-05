package com.fitness.platform.service;

import com.fitness.platform.dto.*;
import com.fitness.platform.entity.Equipment;
import com.fitness.platform.entity.Exercise;
import com.fitness.platform.entity.MuscleGroup;
import com.fitness.platform.repository.EquipmentRepository;
import com.fitness.platform.repository.ExerciseRepository;
import com.fitness.platform.repository.MuscleGroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;
    private final MuscleGroupRepository muscleGroupRepository;
    private final EquipmentRepository equipmentRepository;

    public Page<Exercise> getAllActiveExercises(Pageable pageable) {
        return exerciseRepository.findByIsActiveTrue(pageable);
    }

    public Optional<Exercise> getExerciseById(UUID id) {
        return exerciseRepository.findById(id)
                .filter(Exercise::getIsActive);
    }

    /**
     * Get exercise entity by ID (for internal use, doesn't filter by isActive)
     */
    public Exercise getExerciseEntityById(UUID id) {
        return exerciseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise not found with id: " + id));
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

    // DTO-based methods
    public Page<ExerciseDTO> getExercisesFiltered(ExerciseFilterRequest filter) {
        Pageable pageable = createPageable(filter);

        Page<Exercise> exercises;

        if (filter.getSearchTerm() != null && !filter.getSearchTerm().isEmpty()) {
            exercises = exerciseRepository.findByNameOrDescriptionContainingIgnoreCase(
                    filter.getSearchTerm(), pageable);
        } else if (filter.getMuscleGroupId() != null) {
            exercises = exerciseRepository.findByMuscleGroupId(filter.getMuscleGroupId(), pageable);
        } else if (filter.getEquipmentId() != null) {
            exercises = exerciseRepository.findByEquipmentId(filter.getEquipmentId(), pageable);
        } else if (filter.getDifficultyLevel() != null) {
            exercises = exerciseRepository.findByDifficultyLevel(filter.getDifficultyLevel(), pageable);
        } else {
            exercises = exerciseRepository.findByIsActiveTrue(pageable);
        }

        return exercises.map(this::convertToDTO);
    }

    public ExerciseDTO getExerciseDTOById(UUID id) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise not found with id: " + id));
        return convertToDTO(exercise);
    }

    @Transactional
    public ExerciseDTO createExerciseFromRequest(ExerciseCreateRequest request) {
        if (exerciseRepository.existsByNameIgnoreCase(request.getName())) {
            throw new RuntimeException("Exercise with name '" + request.getName() + "' already exists");
        }

        Exercise exercise = new Exercise();
        exercise.setName(request.getName());
        exercise.setDescription(request.getDescription());
        exercise.setDifficultyLevel(request.getDifficultyLevel());
        exercise.setInstructions(request.getInstructions());
        exercise.setImageUrl(request.getImageUrl());
        exercise.setVideoUrl(request.getVideoUrl());
        exercise.setIsActive(true);

        if (request.getMuscleGroupIds() != null && !request.getMuscleGroupIds().isEmpty()) {
            List<MuscleGroup> muscleGroups = muscleGroupRepository.findAllById(request.getMuscleGroupIds());
            exercise.setMuscleGroups(muscleGroups);
        }

        if (request.getEquipmentIds() != null && !request.getEquipmentIds().isEmpty()) {
            List<Equipment> equipment = equipmentRepository.findAllById(request.getEquipmentIds());
            exercise.setEquipment(equipment);
        }

        Exercise savedExercise = exerciseRepository.save(exercise);
        return convertToDTO(savedExercise);
    }

    @Transactional
    public ExerciseDTO updateExerciseFromRequest(UUID id, ExerciseUpdateRequest request) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise not found with id: " + id));

        if (request.getName() != null && !request.getName().equals(exercise.getName())) {
            if (exerciseRepository.existsByNameIgnoreCase(request.getName())) {
                throw new RuntimeException("Exercise with name '" + request.getName() + "' already exists");
            }
            exercise.setName(request.getName());
        }

        if (request.getDescription() != null) {
            exercise.setDescription(request.getDescription());
        }

        if (request.getDifficultyLevel() != null) {
            exercise.setDifficultyLevel(request.getDifficultyLevel());
        }

        if (request.getInstructions() != null) {
            exercise.setInstructions(request.getInstructions());
        }

        if (request.getImageUrl() != null) {
            exercise.setImageUrl(request.getImageUrl());
        }

        if (request.getVideoUrl() != null) {
            exercise.setVideoUrl(request.getVideoUrl());
        }

        if (request.getIsActive() != null) {
            exercise.setIsActive(request.getIsActive());
        }

        if (request.getMuscleGroupIds() != null) {
            List<MuscleGroup> muscleGroups = muscleGroupRepository.findAllById(request.getMuscleGroupIds());
            exercise.setMuscleGroups(muscleGroups);
        }

        if (request.getEquipmentIds() != null) {
            List<Equipment> equipment = equipmentRepository.findAllById(request.getEquipmentIds());
            exercise.setEquipment(equipment);
        }

        Exercise updatedExercise = exerciseRepository.save(exercise);
        return convertToDTO(updatedExercise);
    }

    public List<MuscleGroupDTO> getAllMuscleGroupDTOs() {
        return muscleGroupRepository.findAllOrderByName().stream()
                .map(this::convertMuscleGroupToDTO)
                .collect(Collectors.toList());
    }

    public List<EquipmentDTO> getAllEquipmentDTOs() {
        return equipmentRepository.findAllOrderByName().stream()
                .map(this::convertEquipmentToDTO)
                .collect(Collectors.toList());
    }

    private ExerciseDTO convertToDTO(Exercise exercise) {
        return ExerciseDTO.builder()
                .id(exercise.getId())
                .name(exercise.getName())
                .description(exercise.getDescription())
                .difficultyLevel(exercise.getDifficultyLevel())
                .instructions(exercise.getInstructions())
                .imageUrl(exercise.getImageUrl())
                .imageUrl2(exercise.getImageUrl2())
                .videoUrl(exercise.getVideoUrl())
                .isActive(exercise.getIsActive())
                .muscleGroups(exercise.getMuscleGroupNames())
                .equipment(exercise.getEquipmentNames())
                .createdAt(exercise.getCreatedAt())
                .updatedAt(exercise.getUpdatedAt())
                .build();
    }

    private MuscleGroupDTO convertMuscleGroupToDTO(MuscleGroup muscleGroup) {
        return MuscleGroupDTO.builder()
                .id(muscleGroup.getId())
                .name(muscleGroup.getName())
                .description(muscleGroup.getDescription())
                .createdAt(muscleGroup.getCreatedAt())
                .exerciseCount(muscleGroup.getExercises().size())
                .build();
    }

    private EquipmentDTO convertEquipmentToDTO(Equipment equipment) {
        return EquipmentDTO.builder()
                .id(equipment.getId())
                .name(equipment.getName())
                .description(equipment.getDescription())
                .createdAt(equipment.getCreatedAt())
                .exerciseCount(equipment.getExercises().size())
                .build();
    }

    private Pageable createPageable(ExerciseFilterRequest filter) {
        int page = filter.getPage() != null ? filter.getPage() : 0;
        int size = filter.getSize() != null ? filter.getSize() : 20;
        String sortBy = filter.getSortBy() != null ? filter.getSortBy() : "name";
        String sortDirection = filter.getSortDirection() != null ? filter.getSortDirection() : "ASC";

        Sort sort = sortDirection.equalsIgnoreCase("DESC")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        return PageRequest.of(page, size, sort);
    }
}
