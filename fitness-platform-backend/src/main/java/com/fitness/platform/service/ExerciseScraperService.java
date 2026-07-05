package com.fitness.platform.service;

import com.fitness.platform.entity.*;
import com.fitness.platform.repository.*;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URL;
import java.time.LocalDateTime;
import java.util.*;
import java.util.logging.Logger;

@Service
public class ExerciseScraperService {

    private static final Logger logger = Logger.getLogger(ExerciseScraperService.class.getName());
    private static final String USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

    @Autowired
    private ExerciseRepository exerciseRepository;

    @Autowired
    private ExerciseScrapingSourceRepository sourceRepository;

    @Autowired
    private ExerciseScrapingLogRepository logRepository;

    @Autowired
    private MuscleGroupRepository muscleGroupRepository;

    @Autowired
    private EquipmentRepository equipmentRepository;

    /**
     * Scrape from a specific source by ID
     */
    @Transactional
    public ExerciseScrapingLog scrapeFromSource(UUID sourceId) {
        ExerciseScrapingSource source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("Exercise scraping source not found: " + sourceId));

        return scrapeSource(source);
    }

    /**
     * Scrape from all active sources
     */
    @Transactional
    public List<ExerciseScrapingLog> scrapeAllActiveSources() {
        List<ExerciseScrapingSource> activeSources = sourceRepository.findByIsActiveTrue();
        List<ExerciseScrapingLog> logs = new ArrayList<>();

        for (ExerciseScrapingSource source : activeSources) {
            try {
                ExerciseScrapingLog log = scrapeSource(source);
                logs.add(log);
                Thread.sleep(source.getCrawlDelaySeconds() * 1000L);
            } catch (Exception e) {
                logger.severe("Error scraping source " + source.getName() + ": " + e.getMessage());
            }
        }

        return logs;
    }

    /**
     * Scrape from all active sources asynchronously
     */
    @Async
    @Transactional
    public void scrapeAllActiveSourcesAsync() {
        logger.info("Starting asynchronous exercise scraping from all active sources...");
        List<ExerciseScrapingLog> logs = scrapeAllActiveSources();
        logger.info("Asynchronous exercise scraping completed. Processed " + logs.size() + " sources.");
    }

    /**
     * Scheduled job to scrape all active sources (daily at 4 AM)
     */
    @Scheduled(cron = "0 0 4 * * *")
    @Transactional
    public void scheduledScraping() {
        logger.info("Starting scheduled exercise scraping...");
        List<ExerciseScrapingLog> logs = scrapeAllActiveSources();
        logger.info("Scheduled exercise scraping completed. Processed " + logs.size() + " sources.");
    }

    /**
     * Scrape a single source and log results
     */
    private ExerciseScrapingLog scrapeSource(ExerciseScrapingSource source) {
        long startTime = System.currentTimeMillis();
        ExerciseScrapingLog log = new ExerciseScrapingLog(source, "IN_PROGRESS");

        int found = 0;
        int saved = 0;
        int skipped = 0;

        try {
            logger.info("Scraping exercises from source: " + source.getName());

            Document doc = Jsoup.connect(source.getBaseUrl())
                    .userAgent(USER_AGENT)
                    .timeout(15000)
                    .get();

            Elements exerciseElements = doc.select(source.getExerciseListSelector());
            found = Math.min(exerciseElements.size(), source.getMaxExercisesPerScrape());

            logger.info("Found " + found + " exercises from " + source.getName());

            int count = 0;
            for (Element exerciseElement : exerciseElements) {
                if (count >= source.getMaxExercisesPerScrape()) {
                    break;
                }

                try {
                    String exerciseName = extractText(exerciseElement, source.getExerciseNameSelector());

                    if (exerciseName == null || exerciseName.trim().isEmpty()) {
                        skipped++;
                        continue;
                    }

                    // Check if exercise already exists
                    if (exerciseRepository.existsByNameIgnoreCase(exerciseName)) {
                        logger.info("Exercise already exists, skipping: " + exerciseName);
                        skipped++;
                        continue;
                    }

                    Exercise exercise = new Exercise();
                    exercise.setName(exerciseName.trim());

                    // Extract description
                    String description = extractText(exerciseElement, source.getExerciseDescriptionSelector());
                    if (description != null && !description.isEmpty()) {
                        exercise.setDescription(description);
                    }

                    // Extract instructions
                    String instructions = extractText(exerciseElement, source.getExerciseInstructionsSelector());
                    if (instructions != null && !instructions.isEmpty()) {
                        exercise.setInstructions(instructions);
                    }

                    // Extract image URL
                    String imageUrl = extractAttribute(exerciseElement, source.getExerciseImageSelector(), "src");
                    if (imageUrl != null && !imageUrl.isEmpty()) {
                        exercise.setImageUrl(makeAbsoluteUrl(imageUrl, source.getBaseUrl()));
                    }

                    // Extract video URL
                    String videoUrl = extractAttribute(exerciseElement, source.getExerciseVideoSelector(), "src");
                    if (videoUrl != null && !videoUrl.isEmpty()) {
                        exercise.setVideoUrl(makeAbsoluteUrl(videoUrl, source.getBaseUrl()));
                    }

                    // Extract and assign muscle group
                    String muscleGroupText = extractText(exerciseElement, source.getMuscleGroupSelector());
                    MuscleGroup muscleGroup = findOrCreateMuscleGroup(muscleGroupText);
                    if (muscleGroup != null) {
                        exercise.getMuscleGroups().add(muscleGroup);
                    }

                    // Extract and assign equipment
                    String equipmentText = extractText(exerciseElement, source.getEquipmentSelector());
                    Equipment equipment = findOrCreateEquipment(equipmentText);
                    if (equipment != null) {
                        exercise.getEquipment().add(equipment);
                    }

                    // Extract difficulty
                    String difficultyText = extractText(exerciseElement, source.getDifficultySelector());
                    if (difficultyText != null && !difficultyText.isEmpty()) {
                        exercise.setDifficultyLevel(parseDifficultyLevel(difficultyText));
                    } else {
                        exercise.setDifficultyLevel(Exercise.DifficultyLevel.INTERMEDIATE);
                    }

                    exercise.setIsActive(true);
                    exerciseRepository.save(exercise);
                    saved++;

                    logger.info("Saved exercise: " + exerciseName);

                    // Respect crawl delay
                    Thread.sleep(source.getCrawlDelaySeconds() * 1000L);

                } catch (Exception e) {
                    logger.warning("Failed to scrape exercise: " + e.getMessage());
                    skipped++;
                }

                count++;
            }

            log.setStatus("SUCCESS");
            source.setLastScrapedAt(LocalDateTime.now());
            sourceRepository.save(source);

        } catch (Exception e) {
            logger.severe("Error scraping from " + source.getName() + ": " + e.getMessage());
            log.setStatus("FAILED");
            log.setErrorMessage(e.getMessage());
        }

        long endTime = System.currentTimeMillis();
        log.setExercisesFound(found);
        log.setExercisesSaved(saved);
        log.setExercisesSkipped(skipped);
        log.setExecutionTimeSeconds((endTime - startTime) / 1000);

        logRepository.save(log);
        logger.info("Scraping complete. Saved: " + saved + ", Skipped: " + skipped);

        return log;
    }

    // Helper methods
    private String extractText(Element parent, String selector) {
        if (selector == null || selector.isEmpty()) return null;
        Element element = parent.selectFirst(selector);
        return element != null ? element.text().trim() : null;
    }

    private String extractAttribute(Element parent, String selector, String attribute) {
        if (selector == null || selector.isEmpty()) return null;
        Element element = parent.selectFirst(selector);
        return element != null ? element.attr(attribute) : null;
    }

    private String makeAbsoluteUrl(String url, String baseUrl) {
        if (url == null || url.isEmpty()) return null;
        if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
        }
        try {
            return new URL(new URL(baseUrl), url).toString();
        } catch (Exception e) {
            return url;
        }
    }

    private MuscleGroup findOrCreateMuscleGroup(String name) {
        if (name == null || name.trim().isEmpty()) {
            return muscleGroupRepository.findByNameIgnoreCase("General")
                    .orElse(muscleGroupRepository.save(new MuscleGroup("General", "General muscle group")));
        }

        String normalizedName = normalizeName(name);
        return muscleGroupRepository.findByNameIgnoreCase(normalizedName)
                .orElseGet(() -> muscleGroupRepository.save(new MuscleGroup(normalizedName, "Scraped muscle group")));
    }

    private Equipment findOrCreateEquipment(String name) {
        if (name == null || name.trim().isEmpty()) {
            return equipmentRepository.findByNameIgnoreCase("Bodyweight")
                    .orElse(equipmentRepository.save(new Equipment("Bodyweight", "No equipment needed")));
        }

        String normalizedName = normalizeName(name);
        return equipmentRepository.findByNameIgnoreCase(normalizedName)
                .orElseGet(() -> equipmentRepository.save(new Equipment(normalizedName, "Scraped equipment")));
    }

    private String normalizeName(String name) {
        if (name == null) return "";
        return name.trim()
                .substring(0, 1).toUpperCase() +
                name.trim().substring(1).toLowerCase();
    }

    private Exercise.DifficultyLevel parseDifficultyLevel(String text) {
        if (text == null) return Exercise.DifficultyLevel.INTERMEDIATE;

        String normalized = text.toLowerCase().trim();
        if (normalized.contains("beginner") || normalized.contains("easy")) {
            return Exercise.DifficultyLevel.BEGINNER;
        } else if (normalized.contains("advanced") || normalized.contains("hard") || normalized.contains("expert")) {
            return Exercise.DifficultyLevel.ADVANCED;
        }
        return Exercise.DifficultyLevel.INTERMEDIATE;
    }
}
