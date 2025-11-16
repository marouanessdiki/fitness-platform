package com.fitness.platform.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_progress")
public class UserProgress {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id = UUID.randomUUID();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_exercise_id", nullable = false)
    private SessionExercise sessionExercise;

    @NotNull
    @Column(name = "workout_date", nullable = false)
    private LocalDate workoutDate;

    @Min(1)
    private Integer actualSets;

    @Min(1)
    private Integer actualReps;

    @Column(precision = 7, scale = 2)
    private BigDecimal actualWeight;

    @Min(1)
    @Max(10)
    private Integer rpe; // Rate of Perceived Exertion (1-10 scale)

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(name = "completed_at", nullable = false)
    private LocalDateTime completedAt;

    // Constructors
    public UserProgress() {}

    public UserProgress(User user, SessionExercise sessionExercise, LocalDate workoutDate) {
        this.user = user;
        this.sessionExercise = sessionExercise;
        this.workoutDate = workoutDate;
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public SessionExercise getSessionExercise() {
        return sessionExercise;
    }

    public void setSessionExercise(SessionExercise sessionExercise) {
        this.sessionExercise = sessionExercise;
    }

    public LocalDate getWorkoutDate() {
        return workoutDate;
    }

    public void setWorkoutDate(LocalDate workoutDate) {
        this.workoutDate = workoutDate;
    }

    public Integer getActualSets() {
        return actualSets;
    }

    public void setActualSets(Integer actualSets) {
        this.actualSets = actualSets;
    }

    public Integer getActualReps() {
        return actualReps;
    }

    public void setActualReps(Integer actualReps) {
        this.actualReps = actualReps;
    }

    public BigDecimal getActualWeight() {
        return actualWeight;
    }

    public void setActualWeight(BigDecimal actualWeight) {
        this.actualWeight = actualWeight;
    }

    public Integer getRpe() {
        return rpe;
    }

    public void setRpe(Integer rpe) {
        this.rpe = rpe;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    // Helper methods
    public String getRpeDescription() {
        if (rpe == null) return "Not specified";
        return switch (rpe) {
            case 1, 2 -> "Very Light";
            case 3, 4 -> "Light";
            case 5, 6 -> "Moderate";
            case 7, 8 -> "Hard";
            case 9 -> "Very Hard";
            case 10 -> "Maximum Effort";
            default -> "Invalid";
        };
    }

    public BigDecimal getTotalVolume() {
        if (actualWeight == null || actualReps == null || actualSets == null) {
            return BigDecimal.ZERO;
        }
        return actualWeight.multiply(BigDecimal.valueOf(actualReps * actualSets));
    }

    public Exercise getExercise() {
        return sessionExercise != null ? sessionExercise.getExercise() : null;
    }

    public String getExerciseName() {
        Exercise exercise = getExercise();
        return exercise != null ? exercise.getName() : "Unknown Exercise";
    }
}
