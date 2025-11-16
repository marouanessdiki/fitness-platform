package com.fitness.platform.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "session_exercises")
public class SessionExercise {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id = UUID.randomUUID();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private WorkoutSession session;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exercise_id", nullable = false)
    private Exercise exercise;

    @NotNull
    @Min(1)
    private Integer sets;

    @Min(1)
    private Integer repsMin;

    @Min(1)
    private Integer repsMax;

    @Column(name = "weight_percentage", precision = 5, scale = 2)
    private BigDecimal weightPercentage; // Percentage of 1RM

    @Min(0)
    @Column(name = "rest_seconds")
    private Integer restSeconds = 60;

    @NotNull
    @Min(1)
    @Column(name = "order_index", nullable = false)
    private Integer orderIndex;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "sessionExercise", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UserProgress> userProgress = new ArrayList<>();

    // Constructors
    public SessionExercise() {}

    public SessionExercise(WorkoutSession session, Exercise exercise, Integer sets, Integer orderIndex) {
        this.session = session;
        this.exercise = exercise;
        this.sets = sets;
        this.orderIndex = orderIndex;
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public WorkoutSession getSession() {
        return session;
    }

    public void setSession(WorkoutSession session) {
        this.session = session;
    }

    public Exercise getExercise() {
        return exercise;
    }

    public void setExercise(Exercise exercise) {
        this.exercise = exercise;
    }

    public Integer getSets() {
        return sets;
    }

    public void setSets(Integer sets) {
        this.sets = sets;
    }

    public Integer getRepsMin() {
        return repsMin;
    }

    public void setRepsMin(Integer repsMin) {
        this.repsMin = repsMin;
    }

    public Integer getRepsMax() {
        return repsMax;
    }

    public void setRepsMax(Integer repsMax) {
        this.repsMax = repsMax;
    }

    public BigDecimal getWeightPercentage() {
        return weightPercentage;
    }

    public void setWeightPercentage(BigDecimal weightPercentage) {
        this.weightPercentage = weightPercentage;
    }

    public Integer getRestSeconds() {
        return restSeconds;
    }

    public void setRestSeconds(Integer restSeconds) {
        this.restSeconds = restSeconds;
    }

    public Integer getOrderIndex() {
        return orderIndex;
    }

    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public List<UserProgress> getUserProgress() {
        return userProgress;
    }

    public void setUserProgress(List<UserProgress> userProgress) {
        this.userProgress = userProgress;
    }

    // Helper methods
    public void addUserProgress(UserProgress progress) {
        userProgress.add(progress);
        progress.setSessionExercise(this);
    }

    public void removeUserProgress(UserProgress progress) {
        userProgress.remove(progress);
        progress.setSessionExercise(null);
    }

    public String getRepRange() {
        if (repsMin != null && repsMax != null) {
            if (repsMin.equals(repsMax)) {
                return repsMin.toString();
            } else {
                return repsMin + "-" + repsMax;
            }
        } else if (repsMin != null) {
            return repsMin + "+";
        } else if (repsMax != null) {
            return "Up to " + repsMax;
        } else {
            return "N/A";
        }
    }

    public boolean hasRepRange() {
        return repsMin != null || repsMax != null;
    }

    public String getRestTimeDisplay() {
        if (restSeconds == null) return "N/A";
        if (restSeconds < 60) return restSeconds + "s";
        int minutes = restSeconds / 60;
        int seconds = restSeconds % 60;
        if (seconds == 0) return minutes + "min";
        return minutes + "min " + seconds + "s";
    }
}
