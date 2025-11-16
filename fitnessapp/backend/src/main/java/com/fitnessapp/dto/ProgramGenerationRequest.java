package com.fitnessapp.dto;

import com.fitnessapp.entity.WorkoutProgram;
import jakarta.validation.constraints.*;

import java.util.List;

public class ProgramGenerationRequest {
    @NotNull(message = "Objective is required")
    private WorkoutProgram.Objective objective;

    @NotNull(message = "Experience level is required")
    private WorkoutProgram.ExperienceLevel experienceLevel;

    @NotNull(message = "Days per week is required")
    @Min(value = 3, message = "Minimum 3 days per week")
    @Max(value = 6, message = "Maximum 6 days per week")
    private Integer daysPerWeek;

    @Min(value = 4, message = "Minimum 4 weeks duration")
    @Max(value = 52, message = "Maximum 52 weeks duration")
    private Integer weeksDuration = 8;

    private List<String> availableEquipment;

    private List<String> focusMuscleGroups;

    // Constructors
    public ProgramGenerationRequest() {}

    // Getters and Setters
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

    public Integer getDaysPerWeek() {
        return daysPerWeek;
    }

    public void setDaysPerWeek(Integer daysPerWeek) {
        this.daysPerWeek = daysPerWeek;
    }

    public Integer getWeeksDuration() {
        return weeksDuration;
    }

    public void setWeeksDuration(Integer weeksDuration) {
        this.weeksDuration = weeksDuration;
    }

    public List<String> getAvailableEquipment() {
        return availableEquipment;
    }

    public void setAvailableEquipment(List<String> availableEquipment) {
        this.availableEquipment = availableEquipment;
    }

    public List<String> getFocusMuscleGroups() {
        return focusMuscleGroups;
    }

    public void setFocusMuscleGroups(List<String> focusMuscleGroups) {
        this.focusMuscleGroups = focusMuscleGroups;
    }
}
