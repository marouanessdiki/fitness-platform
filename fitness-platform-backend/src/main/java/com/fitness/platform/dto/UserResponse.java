package com.fitness.platform.dto;
import com.fitness.platform.entity.*;

import com.fitness.platform.entity.User.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record UserResponse(
        String id,
        String email,
        String firstName,
        String lastName,
        LocalDate birthDate,
        Gender gender,
        BigDecimal weight,
        BigDecimal height,
        ExperienceLevel experienceLevel,
        PrimaryGoal primaryGoal,
        UserRole role,
        boolean isActive,
        boolean emailVerified
) {}
