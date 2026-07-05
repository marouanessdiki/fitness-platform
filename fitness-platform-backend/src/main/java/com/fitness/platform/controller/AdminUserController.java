package com.fitness.platform.controller;

import com.fitness.platform.dto.CreateAdminRequest;
import com.fitness.platform.entity.*;
import com.fitness.platform.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminUserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Promote existing user to admin
     * POST /api/admin/users/{userId}/promote
     */
    @PostMapping("/{userId}/promote")
    public ResponseEntity<Map<String, String>> promoteToAdmin(@PathVariable UUID userId) {
        log.info("Promoting user to admin: {}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        if (user.getRole() == UserRole.ADMIN) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "User is already an admin");
            return ResponseEntity.ok(response);
        }

        user.setRole(UserRole.ADMIN);
        userRepository.save(user);

        log.info("User promoted to admin successfully: {}", userId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "User promoted to admin successfully");
        response.put("userId", userId.toString());
        response.put("email", user.getEmail());

        return ResponseEntity.ok(response);
    }

    /**
     * Demote admin to regular user
     * POST /api/admin/users/{userId}/demote
     */
    @PostMapping("/{userId}/demote")
    public ResponseEntity<Map<String, String>> demoteFromAdmin(@PathVariable UUID userId) {
        log.info("Demoting admin to user: {}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        if (user.getRole() == UserRole.USER) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "User is already a regular user");
            return ResponseEntity.ok(response);
        }

        user.setRole(UserRole.USER);
        userRepository.save(user);

        log.info("Admin demoted to user successfully: {}", userId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Admin demoted to regular user successfully");
        response.put("userId", userId.toString());
        response.put("email", user.getEmail());

        return ResponseEntity.ok(response);
    }

    /**
     * Create new admin user directly
     * POST /api/admin/users/create-admin
     */
    @PostMapping("/create-admin")
    public ResponseEntity<Map<String, String>> createAdminUser(@Valid @RequestBody CreateAdminRequest request) {
        log.info("Creating new admin user: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists: " + request.getEmail());
        }

        User admin = new User();
        admin.setEmail(request.getEmail());
        admin.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        admin.setFirstName(request.getFirstName());
        admin.setLastName(request.getLastName());
        admin.setRole(UserRole.ADMIN);
        admin.setActive(true);
        admin.setEmailVerified(true);
        admin.setProfileCompleted(true);

        // Set default profile data
        admin.setBirthDate(LocalDate.of(1990, 1, 1));
        admin.setGender(Gender.MALE);
        admin.setWeight(new BigDecimal("75.0"));
        admin.setHeight(new BigDecimal("175.0"));
        admin.setExperienceLevel(ExperienceLevel.INTERMEDIATE);
        admin.setPrimaryGoal(PrimaryGoal.GENERAL_FITNESS);

        User savedAdmin = userRepository.save(admin);

        log.info("Admin user created successfully: {}", savedAdmin.getId());

        Map<String, String> response = new HashMap<>();
        response.put("message", "Admin user created successfully");
        response.put("userId", savedAdmin.getId().toString());
        response.put("email", savedAdmin.getEmail());
        response.put("firstName", savedAdmin.getFirstName());
        response.put("lastName", savedAdmin.getLastName());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
