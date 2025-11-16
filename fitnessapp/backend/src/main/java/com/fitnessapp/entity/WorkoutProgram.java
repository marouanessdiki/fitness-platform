package com.fitnessapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "workout_programs")
public class WorkoutProgram {

    public enum Objective {
        MUSCLE_GAIN, FAT_LOSS, STRENGTH, ENDURANCE, GENERAL_FITNESS
    }

    public enum ExperienceLevel {
        BEGINNER, INTERMEDIATE, ADVANCED
    }

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id = UUID.randomUUID();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "objective")
    private Objective objective;

    @Enumerated(EnumType.STRING)
    @Column(name = "experience_level")
    private ExperienceLevel experienceLevel;

    @Min(1)
    @Max(52)
    @Column(name = "weeks_duration")
    private Integer weeksDuration = 8;

    @NotNull
    @Min(1)
    @Max(7)
    @Column(name = "days_per_week", nullable = false)
    private Integer daysPerWeek;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "is_template", nullable = false)
    private Boolean isTemplate = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "program", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WorkoutSession> workoutSessions = new ArrayList<>();

    // Constructors
    public WorkoutProgram() {}

    public WorkoutProgram(User user, String name, Integer daysPerWeek) {
        this.user = user;
        this.name = name;
        this.daysPerWeek = daysPerWeek;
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Objective getObjective() {
        return objective;
    }

    public void setObjective(Objective objective) {
        this.objective = objective;
    }

    public ExperienceLevel getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(ExperienceLevel experienceLevel) {
        this.experienceLevel = experienceLevel;
    }

    public Integer getWeeksDuration() {
        return weeksDuration;
    }

    public void setWeeksDuration(Integer weeksDuration) {
        this.weeksDuration = weeksDuration;
    }

    public Integer getDaysPerWeek() {
        return daysPerWeek;
    }

    public void setDaysPerWeek(Integer daysPerWeek) {
        this.daysPerWeek = daysPerWeek;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public Boolean getIsTemplate() {
        return isTemplate;
    }

    public void setIsTemplate(Boolean isTemplate) {
        this.isTemplate = isTemplate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<WorkoutSession> getWorkoutSessions() {
        return workoutSessions;
    }

    public void setWorkoutSessions(List<WorkoutSession> workoutSessions) {
        this.workoutSessions = workoutSessions;
    }

    // Helper methods
    public void addWorkoutSession(WorkoutSession workoutSession) {
        workoutSessions.add(workoutSession);
        workoutSession.setProgram(this);
    }

    public void removeWorkoutSession(WorkoutSession workoutSession) {
        workoutSessions.remove(workoutSession);
        workoutSession.setProgram(null);
    }

    public WorkoutSession getSessionByDay(Integer dayOfWeek) {
        return workoutSessions.stream()
                .filter(session -> session.getDayOfWeek().equals(dayOfWeek))
                .findFirst()
                .orElse(null);
    }

    public List<WorkoutSession> getSortedSessions() {
        return workoutSessions.stream()
                .sorted((s1, s2) -> s1.getDayOfWeek().compareTo(s2.getDayOfWeek()))
                .toList();
    }
}