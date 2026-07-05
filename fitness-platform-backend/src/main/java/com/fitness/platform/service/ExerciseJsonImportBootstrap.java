package com.fitness.platform.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Bootstraps exercise data by importing from all active JSON sources
 * once the application is ready. This ensures exercises (including
 * images and videos/gifs) are available to the user-facing API
 * without any manual admin interaction.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ExerciseJsonImportBootstrap {

    private final ExerciseJsonImportService exerciseJsonImportService;

    @EventListener(ApplicationReadyEvent.class)
    public void importExercisesOnStartup() {
        try {
            log.info("Starting exercise JSON import from all active sources on startup...");
            ExerciseJsonImportService.ImportResult result = exerciseJsonImportService.importFromAllActiveJsonSources();
            log.info(
                    "Exercise JSON import completed with status={} (found={}, saved={}, skipped={})",
                    result.getStatus(),
                    result.getExercisesFound(),
                    result.getExercisesSaved(),
                    result.getExercisesSkipped()
            );
        } catch (Exception e) {
            log.error("Failed to import exercises from JSON sources on startup", e);
        }
    }
}


