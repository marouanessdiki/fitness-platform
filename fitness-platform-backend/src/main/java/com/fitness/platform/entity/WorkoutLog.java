package com.fitness.platform.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "workout_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkoutLog {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Optional references to link with program/session
    private UUID programId;
    private UUID sessionId;

    private LocalDateTime workoutDate;
    private String exerciseName;
    private String muscleGroup; // CHEST, BACK, LEGS, etc.
    private Integer sets;
    private Integer reps;
    private BigDecimal weight;
    private Integer durationMinutes;
    private Integer caloriesBurned;
    private Integer difficultyRating; // 1-5 stars

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
