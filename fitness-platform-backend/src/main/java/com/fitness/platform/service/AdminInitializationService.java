package com.fitness.platform.service;

import com.fitness.platform.entity.*;
import com.fitness.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminInitializationService implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        initializeDefaultAdmin();
    }

    private void initializeDefaultAdmin() {
        String adminEmail = "admin@fitforce.com";

        if (userRepository.existsByEmail(adminEmail)) {
            log.info("Default admin user already exists: {}", adminEmail);
            return;
        }

        log.info("Creating default admin user...");

        User admin = new User();
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
        admin.setFirstName("Admin");
        admin.setLastName("User");
        admin.setRole(UserRole.ADMIN);
        admin.setActive(true);
        admin.setEmailVerified(true);
        admin.setProfileCompleted(true);

        // Set default profile data so admin can access all features
        admin.setBirthDate(LocalDate.of(1990, 1, 1));
        admin.setGender(Gender.MALE);
        admin.setWeight(new BigDecimal("75.0"));
        admin.setHeight(new BigDecimal("175.0"));
        admin.setExperienceLevel(ExperienceLevel.INTERMEDIATE);
        admin.setPrimaryGoal(PrimaryGoal.GENERAL_FITNESS);

        userRepository.save(admin);

        log.info("=".repeat(80));
        log.info("DEFAULT ADMIN USER CREATED");
        log.info("Email: {}", adminEmail);
        log.info("Password: Admin@123");
        log.info("IMPORTANT: Change this password after first login!");
        log.info("=".repeat(80));
    }
}
