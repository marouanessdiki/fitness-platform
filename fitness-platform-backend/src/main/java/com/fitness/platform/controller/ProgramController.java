package com.fitness.platform.controller;

import com.fitness.platform.dto.ProgramGenerationRequest;
import com.fitness.platform.dto.WorkoutProgramDTO;
import com.fitness.platform.service.JwtService;
import com.fitness.platform.service.ProgramGeneratorService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/programs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class ProgramController {

    private final ProgramGeneratorService programGeneratorService;
    private final JwtService jwtService;

    /**
     * POST /api/programs/generate
     * Generate a personalized workout program
     * Accessible to all authenticated users
     */
    @PostMapping("/generate")
    public ResponseEntity<WorkoutProgramDTO> generateProgram(
            @Valid @RequestBody ProgramGenerationRequest request,
            HttpServletRequest httpRequest,
            Authentication authentication
    ) {
        log.info("Generating program for user: {}", authentication.getName());

        UUID userId = extractUserIdFromRequest(httpRequest);

        WorkoutProgramDTO program = programGeneratorService.generateProgram(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(program);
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
