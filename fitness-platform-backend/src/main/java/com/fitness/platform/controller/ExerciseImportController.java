package com.fitness.platform.controller;

import com.fitness.platform.service.ExerciseJsonImportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Admin controller for managing exercise JSON imports
 */
@RestController
@RequestMapping("/api/admin/exercises")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@RequiredArgsConstructor
@Slf4j
public class ExerciseImportController {

    private final ExerciseJsonImportService exerciseJsonImportService;

    /**
     * Manually trigger import from all active JSON sources
     * POST /api/admin/exercises/import
     */
    @PostMapping("/import")
    public ResponseEntity<Map<String, Object>> importExercises() {
        log.info("Manual exercise import triggered via API");

        try {
            ExerciseJsonImportService.ImportResult result = exerciseJsonImportService.importFromAllActiveJsonSources();

            Map<String, Object> response = new HashMap<>();
            response.put("status", result.getStatus());
            response.put("message", result.getStatus().equals("SUCCESS") ? "Import completed successfully"
                    : "Import failed: " + result.getErrorMessage());
            response.put("exercisesFound", result.getExercisesFound());
            response.put("exercisesSaved", result.getExercisesSaved());
            response.put("exercisesSkipped", result.getExercisesSkipped());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Exercise import failed", e);

            Map<String, Object> response = new HashMap<>();
            response.put("status", "FAILED");
            response.put("message", "Import failed: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());

            return ResponseEntity.internalServerError().body(response);
        }
    }
}
