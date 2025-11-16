package com.fitnessapp.dto;

import com.fitnessapp.entity.WorkoutProgram;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class WorkoutProgramDTO {
    private UUID id;
    private UUID userId;
    private String name;
    private String description;
    private WorkoutProgram.Objective objective;
    private WorkoutProgram.ExperienceLevel experienceLevel;
    private Integer weeksDuration;
    private Integer daysPerWeek;
    private Boolean isActive;
    private Boolean isTemplate;
    private List<WorkoutSessionDTO> workoutSessions;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructors
    public WorkoutProgramDTO() {}

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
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

    public WorkoutProgram.Objective getObjective() {
        return objective;
    }

    public void setObjective(WorkoutProgram.Objective objective) {
        this.objective = objective;
    }

    public WorkoutProgram.ExperienceLevel getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(WorkoutProgram.ExperienceLevel experienceLevel) {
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

    public List<WorkoutSessionDTO> getWorkoutSessions() {
        return workoutSessions;
    }

    public void setWorkoutSessions(List<WorkoutSessionDTO> workoutSessions) {
        this.workoutSessions = workoutSessions;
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
}
