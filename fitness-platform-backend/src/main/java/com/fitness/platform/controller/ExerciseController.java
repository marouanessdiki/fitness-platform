package com.fitness.platform.controller;

import com.fitness.platform.dto.*;
import com.fitness.platform.service.ExerciseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/exercises")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ExerciseController {

    private final ExerciseService exerciseService;

    /**
     * GET /api/exercises
     * Get paginated and filtered list of exercises
     * Accessible to all authenticated users
     */
    @GetMapping
    public ResponseEntity<Page<ExerciseDTO>> getExercises(
            @RequestParam(required = false) String searchTerm,
            @RequestParam(required = false) String difficultyLevel,
            @RequestParam(required = false) UUID muscleGroupId,
            @RequestParam(required = false) UUID equipmentId,
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "20") Integer size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDirection
    ) {
        ExerciseFilterRequest filter = ExerciseFilterRequest.builder()
                .searchTerm(searchTerm)
                .difficultyLevel(difficultyLevel != null ?
                    com.fitness.platform.entity.Exercise.DifficultyLevel.valueOf(difficultyLevel) : null)
                .muscleGroupId(muscleGroupId)
                .equipmentId(equipmentId)
                .isActive(isActive)
                .page(page)
                .size(size)
                .sortBy(sortBy)
                .sortDirection(sortDirection)
                .build();

        Page<ExerciseDTO> exercises = exerciseService.getExercisesFiltered(filter);
        return ResponseEntity.ok(exercises);
    }

    /**
     * GET /api/exercises/{id}
     * Get single exercise by ID
     * Accessible to all authenticated users
     */
    @GetMapping("/{id}")
    public ResponseEntity<ExerciseDTO> getExerciseById(@PathVariable UUID id) {
        ExerciseDTO exercise = exerciseService.getExerciseDTOById(id);
        return ResponseEntity.ok(exercise);
    }

    /**
     * POST /api/exercises
     * Create new exercise
     * ADMIN only
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ExerciseDTO> createExercise(
            @Valid @RequestBody ExerciseCreateRequest request
    ) {
        ExerciseDTO created = exerciseService.createExerciseFromRequest(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * PUT /api/exercises/{id}
     * Update existing exercise
     * ADMIN only
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ExerciseDTO> updateExercise(
            @PathVariable UUID id,
            @Valid @RequestBody ExerciseUpdateRequest request
    ) {
        ExerciseDTO updated = exerciseService.updateExerciseFromRequest(id, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * DELETE /api/exercises/{id}
     * Delete exercise (soft delete)
     * ADMIN only
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteExercise(@PathVariable UUID id) {
        exerciseService.deleteExercise(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/exercises/muscle-groups
     * Get all muscle groups
     * Accessible to all authenticated users
     */
    @GetMapping("/muscle-groups")
    public ResponseEntity<List<MuscleGroupDTO>> getMuscleGroups() {
        List<MuscleGroupDTO> muscleGroups = exerciseService.getAllMuscleGroupDTOs();
        return ResponseEntity.ok(muscleGroups);
    }

    /**
     * GET /api/exercises/equipment
     * Get all equipment
     * Accessible to all authenticated users
     */
    @GetMapping("/equipment")
    public ResponseEntity<List<EquipmentDTO>> getEquipment() {
        List<EquipmentDTO> equipment = exerciseService.getAllEquipmentDTOs();
        return ResponseEntity.ok(equipment);
    }

    /**
     * GET /api/exercises/stats
     * Get exercise statistics
     * Accessible to all authenticated users
     */
    @GetMapping("/stats")
    public ResponseEntity<ExerciseStatsDTO> getExerciseStats() {
        long totalCount = exerciseService.getActiveExerciseCount();
        ExerciseStatsDTO stats = ExerciseStatsDTO.builder()
                .totalActiveExercises(totalCount)
                .build();
        return ResponseEntity.ok(stats);
    }
}
