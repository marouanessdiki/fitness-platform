package com.fitness.platform.controller;

import com.fitness.platform.dto.WorkoutLogDTO;
import com.fitness.platform.entity.User;
import com.fitness.platform.repository.UserRepository;
import com.fitness.platform.service.WorkoutLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/workout-logs")
@RequiredArgsConstructor
public class WorkoutLogController {

    private final WorkoutLogService workoutLogService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<WorkoutLogDTO.Response> logWorkout(
            Authentication authentication,
            @RequestBody WorkoutLogDTO.Request request) {
        User user = getCurrentUser(authentication);
        WorkoutLogDTO.Response response = workoutLogService.logWorkout(user, request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/batch")
    public ResponseEntity<List<WorkoutLogDTO.Response>> logWorkoutBatch(
            Authentication authentication,
            @RequestBody List<WorkoutLogDTO.Request> requests) {
        User user = getCurrentUser(authentication);
        List<WorkoutLogDTO.Response> responses = workoutLogService.logWorkoutBatch(user, requests);
        return ResponseEntity.ok(responses);
    }

    @GetMapping
    public ResponseEntity<List<WorkoutLogDTO.Response>> getMyWorkouts(Authentication authentication) {
        User user = getCurrentUser(authentication);
        List<WorkoutLogDTO.Response> workouts = workoutLogService.getUserWorkouts(user.getId());
        return ResponseEntity.ok(workouts);
    }

    @GetMapping("/range")
    public ResponseEntity<List<WorkoutLogDTO.Response>> getWorkoutsByRange(
            Authentication authentication,
            @RequestParam LocalDateTime start,
            @RequestParam LocalDateTime end) {
        User user = getCurrentUser(authentication);
        List<WorkoutLogDTO.Response> workouts = workoutLogService.getWorkoutsByDateRange(user.getId(), start, end);
        return ResponseEntity.ok(workouts);
    }

    @GetMapping("/stats")
    public ResponseEntity<WorkoutLogDTO.Stats> getProgressStats(Authentication authentication) {
        User user = getCurrentUser(authentication);
        WorkoutLogDTO.Stats stats = workoutLogService.getProgressStats(user.getId());
        return ResponseEntity.ok(stats);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWorkout(
            Authentication authentication,
            @PathVariable UUID id) {
        User user = getCurrentUser(authentication);
        workoutLogService.deleteWorkout(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    private User getCurrentUser(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
