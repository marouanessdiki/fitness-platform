package com.fitness.platform.dto;
import com.fitness.platform.entity.*;

import com.fitness.platform.entity.User.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record UserUpdateRequest(
        @Email @NotBlank String email,
        @Size(min = 8, max = 100) @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$",
                message = "Password must contain at least one uppercase letter, one lowercase letter, and one digit") String password,
        @NotBlank String firstName,
        @NotBlank String lastName,
        LocalDate birthDate,
        Gender gender,
        @DecimalMin(value = "0.0", inclusive = false) BigDecimal weight,
        @DecimalMin(value = "0.0", inclusive = false) BigDecimal height,
        ExperienceLevel experienceLevel,
        PrimaryGoal primaryGoal,
        UserRole role,
        Boolean isActive,
        Boolean emailVerified
) {}
