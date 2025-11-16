package com.fitness.platform.service;

import com.fitness.platform.dto.AuthResponse;
import com.fitness.platform.dto.LoginRequest;
import com.fitness.platform.dto.ProfileUpdateRequest;
import com.fitness.platform.dto.RegisterRequest;
import com.fitness.platform.entity.User;
import com.fitness.platform.exception.EmailAlreadyExistsException;
import com.fitness.platform.exception.InvalidCredentialsException;
import com.fitness.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Attempting to register user with email: {}", request.email());

        // Check if email already exists
        if (userRepository.existsByEmail(request.email())) {
            log.warn("Registration failed: Email already exists - {}", request.email());
            throw new EmailAlreadyExistsException("Email already registered: " + request.email());
        }

        // Create new user
        User user = new User();
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setActive(true);
        user.setEmailVerified(false);
        user.setProfileCompleted(false);

        user = userRepository.save(user);
        log.info("User registered successfully with ID: {}", user.getId());

        // Generate JWT token
        String token = jwtService.generateToken(user.getEmail(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .userId(user.getId().toString())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .profileCompleted(user.isProfileCompleted())
                .role(user.getRole())
                .build();
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        log.info("Attempting login for email: {}", request.email());

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> {
                    log.warn("Login failed: User not found - {}", request.email());
                    return new InvalidCredentialsException("Invalid email or password");
                });

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            log.warn("Login failed: Invalid password for email - {}", request.email());
            throw new InvalidCredentialsException("Invalid email or password");
        }

        if (!user.isActive()) {
            log.warn("Login failed: Account inactive - {}", request.email());
            throw new InvalidCredentialsException("Account is inactive");
        }

        log.info("User logged in successfully: {}", user.getId());

        // Generate JWT token
        String token = jwtService.generateToken(user.getEmail(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .userId(user.getId().toString())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .profileCompleted(user.isProfileCompleted())
                .role(user.getRole())
                .build();
    }

    @Transactional
    public void completeProfile(UUID userId, ProfileUpdateRequest request) {
        log.info("Completing profile for user ID: {}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setBirthDate(request.birthDate());
        user.setGender(request.gender());
        user.setWeight(request.weight());
        user.setHeight(request.height());
        user.setExperienceLevel(request.experienceLevel());
        user.setPrimaryGoal(request.primaryGoal());
        user.setProfileCompleted(true);

        userRepository.save(user);
        log.info("Profile completed successfully for user ID: {}", userId);
    }
}
