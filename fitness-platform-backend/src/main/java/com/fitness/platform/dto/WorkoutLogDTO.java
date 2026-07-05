package com.fitness.platform.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class WorkoutLogDTO {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Request {
        private UUID programId;
        private UUID sessionId;
        private LocalDateTime workoutDate;
        private String exerciseName;
        private String muscleGroup;
        private Integer sets;
        private Integer reps;
        private BigDecimal weight;
        private Integer durationMinutes;
        private Integer caloriesBurned;
        private Integer difficultyRating;
        private String notes;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Response {
        private UUID id;
        private UUID userId;
        private UUID programId;
        private UUID sessionId;
        private LocalDateTime workoutDate;
        private String exerciseName;
        private String muscleGroup;
        private Integer sets;
        private Integer reps;
        private BigDecimal weight;
        private Integer durationMinutes;
        private Integer caloriesBurned;
        private Integer difficultyRating;
        private String notes;
        private LocalDateTime createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Stats {
        private Integer totalWorkouts;
        private Integer totalSets;
        private Integer totalReps;
        private BigDecimal totalWeightLifted;
        private Integer totalDurationMinutes;
        private Integer currentStreak;
        private Integer thisWeekWorkouts;
        private java.util.List<WeeklyProgress> weeklyProgress;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WeeklyProgress {
        private String week;
        private Integer workoutsCompleted;
    }
}
