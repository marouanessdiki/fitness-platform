package com.fitness.platform.dto;

import com.fitness.platform.entity.ExperienceLevel;
import com.fitness.platform.entity.Gender;
import com.fitness.platform.entity.PrimaryGoal;
import com.fitness.platform.entity.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private UUID id;
    private String email;
    private String firstName;
    private String lastName;
    private LocalDate birthDate;
    private Gender gender;
    private BigDecimal weight;
    private BigDecimal height;
    private ExperienceLevel experienceLevel;
    private PrimaryGoal primaryGoal;
    private UserRole role;
    private boolean isActive;
    private boolean emailVerified;
    private boolean profileCompleted;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
