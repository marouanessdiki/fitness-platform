package com.fitness.platform.config;

import com.fitness.platform.entity.ExerciseScrapingSource;
import com.fitness.platform.repository.ExerciseScrapingSourceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/**
 * Initializes the default JSON exercise source configuration on startup.
 * This ensures the ExerciseJsonImportBootstrap has a source to import from.
 */
@Component
@RequiredArgsConstructor
@Slf4j
@Order(1) // Run before ExerciseJsonImportBootstrap
public class ExerciseSourceInitializer implements CommandLineRunner {

    private final ExerciseScrapingSourceRepository sourceRepository;

    @Override
    public void run(String... args) {
        String sourceName = "Local Exercise Database";

        // Check if source already exists
        if (sourceRepository.existsByName(sourceName)) {
            log.info("Exercise source '{}' already exists, skipping initialization", sourceName);
            return;
        }

        log.info("Creating default JSON exercise source configuration...");

        ExerciseScrapingSource source = new ExerciseScrapingSource();
        source.setName(sourceName);
        source.setBaseUrl("http://localhost:8080/all_exercises.json");
        source.setDescription("Local JSON exercise database with 800+ exercises from downloaded exercise files");
        source.setActive(true);
        source.setSourceType(ExerciseScrapingSource.SourceType.JSON);
        source.setMaxExercisesPerScrape(1000);
        source.setCrawlDelaySeconds(0);

        // JSON field mappings matching the all_exercises.json structure
        source.setJsonNameField("name");
        source.setJsonDescriptionField(null); // JSON has no description field, will use first instruction
        source.setJsonInstructionsField("instructions");
        source.setJsonImageField("image");
        source.setJsonImage2Field("image2");
        source.setJsonMuscleGroupsField("muscleGroups");
        source.setJsonEquipmentField("equipment");
        source.setJsonDifficultyField("level");

        sourceRepository.save(source);
        log.info("Successfully created exercise source: {}", sourceName);
    }
}
