package com.fitness.platform.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitness.platform.entity.Equipment;
import com.fitness.platform.entity.Exercise;
import com.fitness.platform.entity.ExerciseScrapingSource;
import com.fitness.platform.entity.MuscleGroup;
import com.fitness.platform.repository.EquipmentRepository;
import com.fitness.platform.repository.ExerciseRepository;
import com.fitness.platform.repository.ExerciseScrapingSourceRepository;
import com.fitness.platform.repository.MuscleGroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.util.UUID;
import java.util.logging.Logger;

@Service
@RequiredArgsConstructor
public class ExerciseJsonImportService {

    private static final Logger logger = Logger.getLogger(ExerciseJsonImportService.class.getName());

    private final ExerciseRepository exerciseRepository;
    private final MuscleGroupRepository muscleGroupRepository;
    private final EquipmentRepository equipmentRepository;
    private final ExerciseScrapingSourceRepository sourceRepository;
    private final ObjectMapper objectMapper;

    /**
     * Import exercises from a specific JSON source by ID
     */
    @Transactional
    public ImportResult importFromSource(UUID sourceId) {
        ExerciseScrapingSource source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("Exercise scraping source not found: " + sourceId));

        if (source.getSourceType() != ExerciseScrapingSource.SourceType.JSON) {
            throw new RuntimeException("Source is not a JSON type. Use HTML scraping instead.");
        }

        return importFromJsonSource(source);
    }

    /**
     * Import exercises from all active JSON sources
     */
    @Transactional
    public ImportResult importFromAllActiveJsonSources() {
        var jsonSources = sourceRepository.findByIsActiveTrue().stream()
                .filter(s -> s.getSourceType() == ExerciseScrapingSource.SourceType.JSON)
                .toList();

        logger.info("Found " + jsonSources.size() + " active JSON sources for import");
        for (ExerciseScrapingSource src : jsonSources) {
            logger.info("  - Source: " + src.getName() + " (URL: " + src.getBaseUrl() + ")");
        }

        ImportResult combinedResult = new ImportResult();
        combinedResult.setStatus("SUCCESS");

        for (ExerciseScrapingSource source : jsonSources) {
            try {
                ImportResult result = importFromJsonSource(source);
                combinedResult.setExercisesFound(combinedResult.getExercisesFound() + result.getExercisesFound());
                combinedResult.setExercisesSaved(combinedResult.getExercisesSaved() + result.getExercisesSaved());
                combinedResult.setExercisesSkipped(combinedResult.getExercisesSkipped() + result.getExercisesSkipped());

                if ("FAILED".equals(result.getStatus())) {
                    combinedResult.setStatus("PARTIAL");
                }
            } catch (Exception e) {
                logger.severe("Failed to import from source " + source.getName() + ": " + e.getMessage());
                combinedResult.setStatus("PARTIAL");
            }
        }

        return combinedResult;
    }

    /**
     * Import exercises from a JSON source
     */
    private ImportResult importFromJsonSource(ExerciseScrapingSource source) {
        long startTime = System.currentTimeMillis();
        ImportResult result = new ImportResult();

        try {
            logger.info("Fetching exercises from JSON source: " + source.getName());

            String jsonContent;
            String baseUrl = source.getBaseUrl();

            // If URL points to localhost or backend, try reading from classpath first
            if (baseUrl.contains("localhost") || baseUrl.contains("backend")
                    || baseUrl.contains("/all_exercises.json")) {
                try {
                    java.io.InputStream inputStream = getClass().getClassLoader()
                            .getResourceAsStream("static/all_exercises.json");
                    if (inputStream != null) {
                        jsonContent = new String(inputStream.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                        logger.info("Successfully read all_exercises.json from classpath");
                    } else {
                        // Fallback to HTTP
                        logger.warning("Could not find all_exercises.json in classpath, falling back to HTTP");
                        HttpClient client = HttpClient.newHttpClient();
                        HttpRequest request = HttpRequest.newBuilder()
                                .uri(URI.create(baseUrl))
                                .GET()
                                .build();
                        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
                        if (response.statusCode() != 200) {
                            result.setStatus("FAILED");
                            result.setErrorMessage("HTTP " + response.statusCode() + " when fetching JSON");
                            return result;
                        }
                        jsonContent = response.body();
                    }
                } catch (Exception e) {
                    logger.warning("Failed to read from classpath, falling back to HTTP: " + e.getMessage());
                    HttpClient client = HttpClient.newHttpClient();
                    HttpRequest request = HttpRequest.newBuilder()
                            .uri(URI.create(baseUrl))
                            .GET()
                            .build();
                    HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
                    if (response.statusCode() != 200) {
                        result.setStatus("FAILED");
                        result.setErrorMessage("HTTP " + response.statusCode() + " when fetching JSON");
                        return result;
                    }
                    jsonContent = response.body();
                }
            } else {
                // Regular HTTP fetch for external URLs
                HttpClient client = HttpClient.newHttpClient();
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(baseUrl))
                        .GET()
                        .build();
                HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
                if (response.statusCode() != 200) {
                    result.setStatus("FAILED");
                    result.setErrorMessage("HTTP " + response.statusCode() + " when fetching JSON");
                    return result;
                }
                jsonContent = response.body();
            }

            // Parse JSON
            JsonNode rootNode = objectMapper.readTree(jsonContent);
            JsonNode exercises = rootNode.isArray() ? rootNode : rootNode;
            result.setExercisesFound(exercises.size());

            logger.info("Found " + exercises.size() + " exercises in JSON from " + source.getName());

            // Import each exercise
            int count = 0;
            for (JsonNode exerciseNode : exercises) {
                if (count >= source.getMaxExercisesPerScrape()) {
                    break;
                }

                try {
                    String name = getJsonField(exerciseNode, source.getJsonNameField());

                    if (name == null || name.trim().isEmpty()) {
                        result.incrementSkipped();
                        continue;
                    }

                    // Check if exercise already exists
                    Exercise exercise = exerciseRepository.findByNameIgnoreCase(name).orElse(null);
                    boolean isNew = exercise == null;

                    if (isNew) {
                        exercise = new Exercise();
                        exercise.setName(name);
                    } else {
                        // Update existing exercise - only update image if missing
                        logger.fine("Exercise already exists, updating image if missing: " + name);
                    }

                    // Description (only set for new exercises)
                    if (isNew) {
                        String description = getJsonField(exerciseNode, source.getJsonDescriptionField());
                        if (description != null && !description.isEmpty()) {
                            exercise.setDescription(description);
                        }
                    }

                    // Instructions (set for new OR if instructions are missing on existing)
                    if (isNew || exercise.getInstructions() == null || exercise.getInstructions().isEmpty()) {
                        String instructions = getJsonField(exerciseNode, source.getJsonInstructionsField());
                        if (instructions != null && !instructions.isEmpty()) {
                            JsonNode instructionsNode = getJsonNode(exerciseNode, source.getJsonInstructionsField());
                            if (instructionsNode != null && instructionsNode.isArray()) {
                                StringBuilder sb = new StringBuilder();
                                int step = 1;
                                for (JsonNode inst : instructionsNode) {
                                    sb.append(step++).append(". ").append(inst.asText()).append("\n");
                                }
                                exercise.setInstructions(sb.toString().trim());
                            } else {
                                exercise.setInstructions(instructions);
                            }
                        }
                    }

                    // Difficulty level (only set for new exercises)
                    if (isNew) {
                        String difficulty = getJsonField(exerciseNode, source.getJsonDifficultyField());
                        exercise.setDifficultyLevel(parseDifficultyLevel(difficulty));
                    }

                    // Image URL - add API path prefix for serving
                    String imagePath = getJsonField(exerciseNode, source.getJsonImageField());
                    if (imagePath != null && !imagePath.isEmpty()) {
                        // Only update image URL if missing or new exercise
                        if (isNew || exercise.getImageUrl() == null || exercise.getImageUrl().isEmpty()) {
                            String imageUrl = imagePath;
                            // Convert relative paths to API paths
                            if (!imageUrl.startsWith("http")) {
                                imageUrl = "/api/exercises/images/" + imagePath;
                            }
                            exercise.setImageUrl(imageUrl);
                        }
                    }

                    // Second image URL (set for new exercises or if missing on existing)
                    if (isNew || exercise.getImageUrl2() == null || exercise.getImageUrl2().isEmpty()) {
                        String image2Path = getJsonField(exerciseNode, source.getJsonImage2Field());
                        if (image2Path != null && !image2Path.isEmpty()) {
                            String imageUrl2 = image2Path;
                            if (!imageUrl2.startsWith("http")) {
                                imageUrl2 = "/api/exercises/images/" + imageUrl2;
                            }
                            exercise.setImageUrl2(imageUrl2);
                        }
                    }

                    // Video URL (only set for new exercises)
                    if (isNew) {
                        String videoUrl = getJsonField(exerciseNode, source.getJsonVideoField());
                        if (videoUrl != null && !videoUrl.isEmpty()) {
                            exercise.setVideoUrl(videoUrl);
                        }
                    }

                    // Equipment (only set for new exercises)
                    if (isNew) {
                        String equipmentText = getJsonField(exerciseNode, source.getJsonEquipmentField());
                        Equipment equipment = findOrCreateEquipment(equipmentText);
                        exercise.getEquipment().add(equipment);
                    }

                    // Muscle groups (only set for new exercises)
                    if (isNew) {
                        JsonNode muscleGroupsNode = getJsonNode(exerciseNode, source.getJsonMuscleGroupsField());
                        if (muscleGroupsNode != null) {
                            if (muscleGroupsNode.isArray()) {
                                for (JsonNode muscleNode : muscleGroupsNode) {
                                    MuscleGroup muscleGroup = findOrCreateMuscleGroup(muscleNode.asText());
                                    exercise.getMuscleGroups().add(muscleGroup);
                                }
                            } else {
                                MuscleGroup muscleGroup = findOrCreateMuscleGroup(muscleGroupsNode.asText());
                                exercise.getMuscleGroups().add(muscleGroup);
                            }
                        }

                        // If still no muscle groups, add "General"
                        if (exercise.getMuscleGroups().isEmpty()) {
                            MuscleGroup general = findOrCreateMuscleGroup("general");
                            exercise.getMuscleGroups().add(general);
                        }
                    }

                    exercise.setIsActive(true);
                    exerciseRepository.save(exercise);

                    if (isNew) {
                        result.incrementSaved();
                        logger.fine("Imported exercise: " + name);
                    } else {
                        result.incrementSkipped();
                        logger.fine("Updated exercise image: " + name);
                    }

                } catch (Exception e) {
                    logger.warning("Failed to import exercise: " + e.getMessage());
                    result.incrementSkipped();
                }

                count++;
            }

            result.setStatus("SUCCESS");
            logger.info("Import completed. Saved: " + result.getExercisesSaved() + ", Skipped: "
                    + result.getExercisesSkipped());

        } catch (Exception e) {
            logger.severe("Error importing from " + source.getName() + ": " + e.getMessage());
            result.setStatus("FAILED");
            result.setErrorMessage(e.getMessage());
        }

        long endTime = System.currentTimeMillis();
        result.setExecutionTimeSeconds((endTime - startTime) / 1000);

        return result;
    }

    // Helper methods
    private String getJsonField(JsonNode node, String fieldPath) {
        if (fieldPath == null || fieldPath.isEmpty()) {
            return null;
        }

        JsonNode resultNode = getJsonNode(node, fieldPath);
        return resultNode != null ? resultNode.asText() : null;
    }

    private JsonNode getJsonNode(JsonNode node, String fieldPath) {
        if (fieldPath == null || fieldPath.isEmpty()) {
            return null;
        }

        // Support dot notation (e.g., "exercise.name")
        String[] parts = fieldPath.split("\\.");
        JsonNode current = node;

        for (String part : parts) {
            if (current == null) {
                return null;
            }
            current = current.get(part);
        }

        return current;
    }

    private String extractBaseDomain(String url) {
        try {
            URI uri = new URI(url);
            return uri.getScheme() + "://" + uri.getHost();
        } catch (Exception e) {
            return url;
        }
    }

    private MuscleGroup findOrCreateMuscleGroup(String name) {
        if (name == null || name.trim().isEmpty()) {
            name = "General";
        }

        String normalizedName = normalizeName(name);
        return muscleGroupRepository.findByNameIgnoreCase(normalizedName)
                .orElseGet(() -> muscleGroupRepository.save(new MuscleGroup(normalizedName, "Imported muscle group")));
    }

    private Equipment findOrCreateEquipment(String name) {
        if (name == null || name.trim().isEmpty()) {
            name = "Bodyweight";
        }

        String normalizedName = normalizeName(name);
        return equipmentRepository.findByNameIgnoreCase(normalizedName)
                .orElseGet(() -> equipmentRepository.save(new Equipment(normalizedName, "Imported equipment")));
    }

    private String normalizeName(String name) {
        if (name == null)
            return "";
        // Capitalize first letter of each word
        String[] words = name.trim().toLowerCase().split("\\s+");
        StringBuilder result = new StringBuilder();
        for (String word : words) {
            if (!word.isEmpty()) {
                result.append(Character.toUpperCase(word.charAt(0)))
                        .append(word.substring(1))
                        .append(" ");
            }
        }
        return result.toString().trim();
    }

    private String determineContentType(String imagePath) {
        if (imagePath == null)
            return "image/jpeg";

        String lowerPath = imagePath.toLowerCase();
        if (lowerPath.endsWith(".png")) {
            return "image/png";
        } else if (lowerPath.endsWith(".gif")) {
            return "image/gif";
        } else if (lowerPath.endsWith(".jpg") || lowerPath.endsWith(".jpeg")) {
            return "image/jpeg";
        } else if (lowerPath.endsWith(".webp")) {
            return "image/webp";
        }
        return "image/jpeg"; // default
    }

    private Exercise.DifficultyLevel parseDifficultyLevel(String level) {
        if (level == null)
            return Exercise.DifficultyLevel.INTERMEDIATE;

        String normalized = level.toLowerCase().trim();
        return switch (normalized) {
            case "beginner", "easy" -> Exercise.DifficultyLevel.BEGINNER;
            case "expert", "advanced", "hard" -> Exercise.DifficultyLevel.ADVANCED;
            default -> Exercise.DifficultyLevel.INTERMEDIATE;
        };
    }

    // Result class
    public static class ImportResult {
        private String status = "IN_PROGRESS";
        private int exercisesFound = 0;
        private int exercisesSaved = 0;
        private int exercisesSkipped = 0;
        private String errorMessage;
        private long executionTimeSeconds = 0;

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public int getExercisesFound() {
            return exercisesFound;
        }

        public void setExercisesFound(int exercisesFound) {
            this.exercisesFound = exercisesFound;
        }

        public int getExercisesSaved() {
            return exercisesSaved;
        }

        public void setExercisesSaved(int exercisesSaved) {
            this.exercisesSaved = exercisesSaved;
        }

        public void incrementSaved() {
            this.exercisesSaved++;
        }

        public int getExercisesSkipped() {
            return exercisesSkipped;
        }

        public void setExercisesSkipped(int exercisesSkipped) {
            this.exercisesSkipped = exercisesSkipped;
        }

        public void incrementSkipped() {
            this.exercisesSkipped++;
        }

        public String getErrorMessage() {
            return errorMessage;
        }

        public void setErrorMessage(String errorMessage) {
            this.errorMessage = errorMessage;
        }

        public long getExecutionTimeSeconds() {
            return executionTimeSeconds;
        }

        public void setExecutionTimeSeconds(long executionTimeSeconds) {
            this.executionTimeSeconds = executionTimeSeconds;
        }
    }
}
