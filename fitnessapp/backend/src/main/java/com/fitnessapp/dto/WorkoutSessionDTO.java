package com.fitnessapp.dto;

import java.util.List;
import java.util.UUID;

public class WorkoutSessionDTO {
    private UUID id;
    private String name;
    private Integer dayOfWeek;
    private String sessionType;
    private List<SessionExerciseDTO> exercises;

    // Constructors
    public WorkoutSessionDTO() {}

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(Integer dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public String getSessionType() {
        return sessionType;
    }

    public void setSessionType(String sessionType) {
        this.sessionType = sessionType;
    }

    public List<SessionExerciseDTO> getExercises() {
        return exercises;
    }

    public void setExercises(List<SessionExerciseDTO> exercises) {
        this.exercises = exercises;
    }
}
