package com.fitness.platform.controllers;

import com.fitness.platform.dto.*;
import com.fitness.platform.service.JwtService;
import com.fitness.platform.services.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    private final UserService service;
    private final JwtService jwtService;

    public UserController(UserService service, JwtService jwtService) {
        this.service = service;
        this.jwtService = jwtService;
        logger.info("UserController initialized");
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(@Valid @RequestBody UserCreateRequest req) {
        logger.info("POST /api/users - Creating new user");
        UserResponse created = service.create(req);
        logger.info("User created with ID: {}", created.id());
        return ResponseEntity.created(URI.create("/api/users/" + created.id())).body(created);
    }

    @GetMapping("/me")
    public UserDTO getCurrentUser(HttpServletRequest request) {
        logger.info("GET /api/users/me - Fetching current user profile");
        UUID userId = extractUserIdFromRequest(request);
        return service.getUserProfile(userId);
    }

    @GetMapping("/{id}")
    public UserResponse get(@PathVariable UUID id) {
        logger.info("GET /api/users/{} - Fetching user", id);
        return service.get(id);
    }

    @GetMapping
    public Page<UserResponse> list(@PageableDefault(size = 20) Pageable pageable) {
        logger.info("GET /api/users - Listing users");
        return service.list(pageable);
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable UUID id, @Valid @RequestBody UserUpdateRequest req) {
        logger.info("PUT /api/users/{} - Updating user", id);
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        logger.info("DELETE /api/users/{} - Deleting user", id);
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    private UUID extractUserIdFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String jwt = authHeader.substring(7);
            return jwtService.extractUserId(jwt);
        }
        throw new RuntimeException("Unable to extract user ID from request");
    }
}
