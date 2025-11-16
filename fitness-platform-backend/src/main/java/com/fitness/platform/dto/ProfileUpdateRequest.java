package com.fitness.platform.dto;

import com.fitness.platform.entity.ExperienceLevel;
import com.fitness.platform.entity.Gender;
import com.fitness.platform.entity.PrimaryGoal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ProfileUpdateRequest(
    @NotNull(message = "Birth date is required")
    @Past(message = "Birth date must be in the past")
    LocalDate birthDate,

    @NotNull(message = "Gender is required")
    Gender gender,

    @NotNull(message = "Weight is required")
    @DecimalMin(value = "20.0", message = "Weight must be at least 20 kg")
    BigDecimal weight,

    @NotNull(message = "Height is required")
    @DecimalMin(value = "50.0", message = "Height must be at least 50 cm")
    BigDecimal height,

    @NotNull(message = "Experience level is required")
    ExperienceLevel experienceLevel,

    @NotNull(message = "Primary goal is required")
    PrimaryGoal primaryGoal
) {}
