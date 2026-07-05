package com.fitness.platform.mapper;

import com.fitness.platform.dto.UserDTO;
import com.fitness.platform.dto.UserResponse;
import com.fitness.platform.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public static UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }
        return new UserResponse(
                user.getId().toString(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getBirthDate(),
                user.getGender(),
                user.getWeight(),
                user.getHeight(),
                user.getExperienceLevel(),
                user.getPrimaryGoal(),
                user.getRole(),
                user.isActive(),
                user.isEmailVerified());
    }

    public UserDTO toDTO(User user) {
        if (user == null) {
            return null;
        }

        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .birthDate(user.getBirthDate())
                .gender(user.getGender())
                .weight(user.getWeight())
                .height(user.getHeight())
                .experienceLevel(user.getExperienceLevel())
                .primaryGoal(user.getPrimaryGoal())
                .role(user.getRole())
                .isActive(user.isActive())
                .emailVerified(user.isEmailVerified())
                .profileCompleted(user.isProfileCompleted())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    public User toEntity(UserDTO dto) {
        if (dto == null) {
            return null;
        }

        User user = new User();
        user.setId(dto.getId());
        user.setEmail(dto.getEmail());
        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setBirthDate(dto.getBirthDate());
        user.setGender(dto.getGender());
        user.setWeight(dto.getWeight());
        user.setHeight(dto.getHeight());
        user.setExperienceLevel(dto.getExperienceLevel());
        user.setPrimaryGoal(dto.getPrimaryGoal());
        user.setRole(dto.getRole());
        user.setActive(dto.isActive());
        user.setEmailVerified(dto.isEmailVerified());
        user.setProfileCompleted(dto.isProfileCompleted());

        return user;
    }
}
