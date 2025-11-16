package com.fitness.platform.controller;

import com.fitness.platform.dto.AuthResponse;
import com.fitness.platform.dto.LoginRequest;
import com.fitness.platform.dto.ProfileUpdateRequest;
import com.fitness.platform.dto.RegisterRequest;
import com.fitness.platform.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        log.info("POST /api/auth/register - Email: {}", request.email());
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        log.info("POST /api/auth/login - Email: {}", request.email());
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile/{userId}")
    public ResponseEntity<Void> completeProfile(
            @PathVariable UUID userId,
            @Valid @RequestBody ProfileUpdateRequest request) {
        log.info("PUT /api/auth/profile/{} - Completing profile", userId);
        authService.completeProfile(userId, request);
        return ResponseEntity.noContent().build();
    }
}
