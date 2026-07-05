package com.fitness.platform.controller;

import com.fitness.platform.dto.ManualProgramRequest;
import com.fitness.platform.dto.ProgramGenerationRequest;
import com.fitness.platform.dto.WorkoutProgramDTO;
import com.fitness.platform.entity.WorkoutProgram;
import com.fitness.platform.repository.WorkoutProgramRepository;
import com.fitness.platform.service.JwtService;
import com.fitness.platform.service.PdfGeneratorService;
import com.fitness.platform.service.ProgramGeneratorService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/programs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class ProgramController {

    private final ProgramGeneratorService programGeneratorService;
    private final PdfGeneratorService pdfGeneratorService;
    private final WorkoutProgramRepository workoutProgramRepository;
    private final JwtService jwtService;

    /**
     * GET /api/programs
     * Get all active programs for the current user
     * Accessible to all authenticated users
     */
    @GetMapping
    public ResponseEntity<List<WorkoutProgramDTO>> getUserPrograms(
            HttpServletRequest httpRequest,
            Authentication authentication) {
        log.info("Fetching programs for user: {}", authentication.getName());

        UUID userId = extractUserIdFromRequest(httpRequest);

        List<WorkoutProgramDTO> programs = programGeneratorService.getUserPrograms(userId);

        return ResponseEntity.ok(programs);
    }

    /**
     * GET /api/programs/{id}
     * Get a specific program by ID
     * Accessible to program owner only
     */
    @GetMapping("/{id}")
    public ResponseEntity<WorkoutProgramDTO> getProgramById(
            @PathVariable UUID id,
            HttpServletRequest httpRequest,
            Authentication authentication) {
        log.info("Fetching program {} for user: {}", id, authentication.getName());

        UUID userId = extractUserIdFromRequest(httpRequest);

        WorkoutProgramDTO program = programGeneratorService.getProgramById(id, userId);

        if (program == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(program);
    }

    /**
     * POST /api/programs/generate
     * Generate a personalized workout program
     * Accessible to all authenticated users
     */
    @PostMapping("/generate")
    public ResponseEntity<WorkoutProgramDTO> generateProgram(
            @Valid @RequestBody ProgramGenerationRequest request,
            HttpServletRequest httpRequest,
            Authentication authentication) {
        log.info("Generating program for user: {}", authentication.getName());

        UUID userId = extractUserIdFromRequest(httpRequest);

        WorkoutProgramDTO program = programGeneratorService.generateProgram(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(program);
    }

    /**
     * POST /api/programs/manual
     * Create a manual workout program
     * Accessible to all authenticated users
     */
    @PostMapping("/manual")
    public ResponseEntity<WorkoutProgramDTO> createManualProgram(
            @Valid @RequestBody ManualProgramRequest request,
            HttpServletRequest httpRequest,
            Authentication authentication) {
        log.info("Creating manual program for user: {}", authentication.getName());

        UUID userId = extractUserIdFromRequest(httpRequest);

        WorkoutProgramDTO program = programGeneratorService.createManualProgram(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(program);
    }

    /**
     * PUT /api/programs/{id}
     * Update an existing workout program
     * Accessible to program owner only
     */
    @PutMapping("/{id}")
    public ResponseEntity<WorkoutProgramDTO> updateProgram(
            @PathVariable UUID id,
            @Valid @RequestBody ManualProgramRequest request,
            HttpServletRequest httpRequest,
            Authentication authentication) {
        log.info("Updating program {} for user: {}", id, authentication.getName());

        UUID userId = extractUserIdFromRequest(httpRequest);

        WorkoutProgramDTO program = programGeneratorService.updateProgram(id, request, userId);

        return ResponseEntity.ok(program);
    }

    /**
     * GET /api/programs/{id}/pdf
     * Download program as PDF
     * Accessible to program owner only
     */
    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadProgramPdf(
            @PathVariable UUID id,
            HttpServletRequest httpRequest,
            Authentication authentication) {
        log.info("Generating PDF for program {} for user: {}", id, authentication.getName());

        UUID userId = extractUserIdFromRequest(httpRequest);

        WorkoutProgram program = workoutProgramRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Program not found: " + id));

        // Verify ownership
        if (!program.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        byte[] pdfBytes = pdfGeneratorService.generateProgramPdf(program);

        String filename = program.getName().replaceAll("\\s+", "_") + "_workout_program.pdf";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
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
