package com.fitness.platform.mappers;

import com.fitness.platform.dto.UserResponse;
import com.fitness.platform.entity.User;

public final class UserMapper {
    private UserMapper() {}

    public static UserResponse toResponse(User u) {
        return new UserResponse(
                u.getId().toString(),
                u.getEmail(),
                u.getFirstName(),
                u.getLastName(),
                u.getBirthDate(),
                u.getGender(),
                u.getWeight(),
                u.getHeight(),
                u.getExperienceLevel(),
                u.getPrimaryGoal(),
                u.getRole(),
                u.isActive(),
                u.isEmailVerified()
        );
    }
}
