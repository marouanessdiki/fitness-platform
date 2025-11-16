package com.fitnessapp.controller;

import com.fitnessapp.dto.ExerciseDTO;
import com.fitnessapp.mapper.ExerciseMapper;
import com.fitnessapp.repository.ExerciseRepository;
import com.fitnessapp.service.ExerciseService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/exercises")
@CrossOrigin(origins = "*")
public class ExerciseController {

    private final ExerciseService exerciseService;
    private final ExerciseRepository exerciseRepository;
    private final ExerciseMapper exerciseMapper;

    @Autowired
    public ExerciseController(
            ExerciseService exerciseService,
            ExerciseRepository exerciseRepository,
            ExerciseMapper exerciseMapper) {
        this.exerciseService = exerciseService;
        this.exerciseRepository = exerciseRepository;
        this.exerciseMapper = exerciseMapper;
    }

    @GetMapping
    public ResponseEntity<Page<ExerciseDTO>> getAllExercises(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ExerciseDTO> exercises = exerciseRepository.findByIsActiveTrue(pageable)
            .map(exerciseMapper::toDTO);

        return ResponseEntity.ok(exercises);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ExerciseDTO> getExerciseById(@PathVariable UUID id) {
        return exerciseRepository.findById(id)
            .map(exerciseMapper::toDTO)
            .map(ResponseEntity::ok)
            .orElseThrow(() -> new EntityNotFoundException("Exercise not found with id: " + id));
    }

    @GetMapping("/muscle-group/{muscleGroup}")
    public ResponseEntity<Page<ExerciseDTO>> getExercisesByMuscleGroup(
            @PathVariable String muscleGroup,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ExerciseDTO> exercises = exerciseRepository.findByMuscleGroups_Name(muscleGroup, pageable)
            .map(exerciseMapper::toDTO);

        return ResponseEntity.ok(exercises);
    }

    @GetMapping("/difficulty/{difficultyLevel}")
    public ResponseEntity<List<ExerciseDTO>> getExercisesByDifficulty(
            @PathVariable String difficultyLevel) {

        List<ExerciseDTO> exercises = exerciseService.findByDifficultyLevel(difficultyLevel)
            .stream()
            .map(exerciseMapper::toDTO)
            .collect(Collectors.toList());

        return ResponseEntity.ok(exercises);
    }

    @GetMapping("/search")
    public ResponseEntity<Page<ExerciseDTO>> searchExercises(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ExerciseDTO> exercises = exerciseRepository.searchExercises(keyword, pageable)
            .map(exerciseMapper::toDTO);

        return ResponseEntity.ok(exercises);
    }
}
