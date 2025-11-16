package com.fitness.platform.dto;

import com.fitness.platform.entity.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    @Builder.Default
    private String type = "Bearer";
    private String userId;
    private String email;
    private String firstName;
    private String lastName;
    private boolean profileCompleted;
    private UserRole role;
}
