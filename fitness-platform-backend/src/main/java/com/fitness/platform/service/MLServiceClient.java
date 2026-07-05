package com.fitness.platform.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;

import java.util.HashMap;
import java.util.Map;

/**
 * Client for communicating with the Python ML Service (Flask API)
 * Provides methods for nutrition calculation and workout split recommendations
 */
@Service
@Slf4j
public class MLServiceClient {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final String mlServiceBaseUrl;

    public MLServiceClient(
            @Value("${ml.service.url:http://localhost:5000}") String mlServiceBaseUrl) {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
        this.mlServiceBaseUrl = mlServiceBaseUrl;
        log.info("ML Service Client initialized with base URL: {}", mlServiceBaseUrl);
    }

    /**
     * Calculate nutrition plan (TDEE and macros) for a user
     *
     * @param age           User's age
     * @param gender        User's gender (MALE/FEMALE)
     * @param weight        User's weight in kg
     * @param height        User's height in cm
     * @param activityLevel User's activity level (BEGINNER/INTERMEDIATE/ADVANCED)
     * @param goal          User's primary goal
     *                      (WEIGHT_LOSS/MUSCLE_GAIN/GENERAL_FITNESS)
     * @return Nutrition calculation response from ML service
     */
    public NutritionResponse calculateNutrition(
            int age,
            String gender,
            double weight,
            double height,
            String activityLevel,
            String goal) {

        try {
            String url = mlServiceBaseUrl + "/api/nutrition/calculate";

            Map<String, Object> request = new HashMap<>();
            request.put("age", age);
            request.put("gender", gender);
            request.put("weight", weight);
            request.put("height", height);
            request.put("activityLevel", activityLevel);
            request.put("goal", goal);

            log.debug("Calling ML service: POST {} with data: {}", url, request);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    String.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                JsonNode jsonNode = objectMapper.readTree(response.getBody());

                NutritionResponse nutritionResponse = new NutritionResponse();
                nutritionResponse.setTdee(jsonNode.get("tdee").asInt());
                nutritionResponse.setTargetCalories(jsonNode.get("targetCalories").asInt());

                JsonNode macros = jsonNode.get("macros");
                if (macros != null) {
                    nutritionResponse.setProteinGrams(macros.get("protein").get("grams").asDouble());
                    nutritionResponse.setProteinCalories(macros.get("protein").get("calories").asInt());
                    nutritionResponse.setProteinPercentage(macros.get("protein").get("percentage").asInt());

                    nutritionResponse.setCarbsGrams(macros.get("carbs").get("grams").asDouble());
                    nutritionResponse.setCarbsCalories(macros.get("carbs").get("calories").asInt());
                    nutritionResponse.setCarbsPercentage(macros.get("carbs").get("percentage").asInt());

                    nutritionResponse.setFatsGrams(macros.get("fats").get("grams").asDouble());
                    nutritionResponse.setFatsCalories(macros.get("fats").get("calories").asInt());
                    nutritionResponse.setFatsPercentage(macros.get("fats").get("percentage").asInt());
                }

                log.info("Successfully calculated nutrition: {} calories, {}g protein",
                        nutritionResponse.getTargetCalories(), nutritionResponse.getProteinGrams());

                return nutritionResponse;
            }

            log.error("Failed to calculate nutrition: received status {}", response.getStatusCode());
            return null;

        } catch (HttpClientErrorException | HttpServerErrorException e) {
            log.error("HTTP error calling ML service: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return null;
        } catch (Exception e) {
            log.error("Error calling ML service for nutrition calculation", e);
            return null;
        }
    }

    /**
     * Get workout split recommendation using ML model
     *
     * @param age             User's age
     * @param gender          User's gender (MALE/FEMALE)
     * @param weight          User's weight in kg
     * @param height          User's height in cm
     * @param experienceLevel User's experience level
     *                        (BEGINNER/INTERMEDIATE/ADVANCED)
     * @param goal            User's primary goal
     *                        (WEIGHT_LOSS/MUSCLE_GAIN/GENERAL_FITNESS)
     * @return Workout split recommendation response
     */
    public WorkoutSplitResponse recommendWorkoutSplit(
            int age,
            String gender,
            double weight,
            double height,
            String experienceLevel,
            String goal) {

        try {
            String url = mlServiceBaseUrl + "/api/workout/recommend-split";

            Map<String, Object> request = new HashMap<>();
            request.put("age", age);
            request.put("gender", gender);
            request.put("weight", weight);
            request.put("height", height);
            request.put("experienceLevel", experienceLevel);
            request.put("goal", goal);

            log.debug("Calling ML service: POST {} with data: {}", url, request);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    String.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                JsonNode jsonNode = objectMapper.readTree(response.getBody());

                WorkoutSplitResponse splitResponse = new WorkoutSplitResponse();
                splitResponse.setRecommendedSplit(jsonNode.get("recommendedSplit").asText());
                splitResponse.setConfidence(jsonNode.get("confidence").asDouble());
                splitResponse.setDescription(jsonNode.get("description").asText());

                log.info("Successfully recommended workout split: {} (confidence: {}%)",
                        splitResponse.getRecommendedSplit(), splitResponse.getConfidence());

                return splitResponse;
            }

            log.error("Failed to get workout split recommendation: received status {}", response.getStatusCode());
            return null;

        } catch (HttpClientErrorException | HttpServerErrorException e) {
            log.error("HTTP error calling ML service: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return null;
        } catch (Exception e) {
            log.error("Error calling ML service for workout split recommendation", e);
            return null;
        }
    }

    /**
     * Check if ML service is available
     *
     * @return true if ML service is healthy, false otherwise
     */
    public boolean isMLServiceAvailable() {
        try {
            String url = mlServiceBaseUrl + "/health";
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            return response.getStatusCode() == HttpStatus.OK;
        } catch (Exception e) {
            log.warn("ML service is not available: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Search for foods in the nutrition database
     *
     * @param query Search query string
     * @param limit Maximum number of results (default: 10)
     * @return JSON string response with foods array
     */
    public String searchFoods(String query, int limit) {
        try {
            String url = mlServiceBaseUrl + "/api/nutrition/foods/search";
            String fullUrl = url + "?q=" + java.net.URLEncoder.encode(query, "UTF-8") + "&limit=" + limit;

            log.debug("Calling ML service: GET {}", fullUrl);

            ResponseEntity<String> response = restTemplate.getForEntity(fullUrl, String.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                log.info("Successfully searched foods for query: {} (limit: {})", query, limit);
                return response.getBody();
            }

            log.error("Failed to search foods: received status {}", response.getStatusCode());
            return null;

        } catch (HttpClientErrorException | HttpServerErrorException e) {
            log.error("HTTP error calling ML service: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return null;
        } catch (Exception e) {
            log.error("Error calling ML service for food search", e);
            return null;
        }
    }

    /**
     * Chat with the nutrition AI assistant
     *
     * @param request Map containing message and user context
     * @return JSON string response with AI response
     */
    public String chatWithNutritionBot(Map<String, Object> request) {
        try {
            String url = mlServiceBaseUrl + "/api/nutrition/chat";

            log.debug("Calling ML service: POST {} with data: {}", url, request);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    String.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                log.info("Successfully got chatbot response");
                return response.getBody();
            }

            log.error("Failed to get chatbot response: received status {}", response.getStatusCode());
            return null;

        } catch (HttpClientErrorException | HttpServerErrorException e) {
            log.error("HTTP error calling ML chatbot: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return null;
        } catch (Exception e) {
            log.error("Error calling ML service for chatbot", e);
            return null;
        }
    }

    // Response DTOs

    public static class NutritionResponse {
        private int tdee;
        private int targetCalories;
        private double proteinGrams;
        private int proteinCalories;
        private int proteinPercentage;
        private double carbsGrams;
        private int carbsCalories;
        private int carbsPercentage;
        private double fatsGrams;
        private int fatsCalories;
        private int fatsPercentage;

        // Getters and Setters
        public int getTdee() {
            return tdee;
        }

        public void setTdee(int tdee) {
            this.tdee = tdee;
        }

        public int getTargetCalories() {
            return targetCalories;
        }

        public void setTargetCalories(int targetCalories) {
            this.targetCalories = targetCalories;
        }

        public double getProteinGrams() {
            return proteinGrams;
        }

        public void setProteinGrams(double proteinGrams) {
            this.proteinGrams = proteinGrams;
        }

        public int getProteinCalories() {
            return proteinCalories;
        }

        public void setProteinCalories(int proteinCalories) {
            this.proteinCalories = proteinCalories;
        }

        public int getProteinPercentage() {
            return proteinPercentage;
        }

        public void setProteinPercentage(int proteinPercentage) {
            this.proteinPercentage = proteinPercentage;
        }

        public double getCarbsGrams() {
            return carbsGrams;
        }

        public void setCarbsGrams(double carbsGrams) {
            this.carbsGrams = carbsGrams;
        }

        public int getCarbsCalories() {
            return carbsCalories;
        }

        public void setCarbsCalories(int carbsCalories) {
            this.carbsCalories = carbsCalories;
        }

        public int getCarbsPercentage() {
            return carbsPercentage;
        }

        public void setCarbsPercentage(int carbsPercentage) {
            this.carbsPercentage = carbsPercentage;
        }

        public double getFatsGrams() {
            return fatsGrams;
        }

        public void setFatsGrams(double fatsGrams) {
            this.fatsGrams = fatsGrams;
        }

        public int getFatsCalories() {
            return fatsCalories;
        }

        public void setFatsCalories(int fatsCalories) {
            this.fatsCalories = fatsCalories;
        }

        public int getFatsPercentage() {
            return fatsPercentage;
        }

        public void setFatsPercentage(int fatsPercentage) {
            this.fatsPercentage = fatsPercentage;
        }
    }

    public static class WorkoutSplitResponse {
        private String recommendedSplit;
        private double confidence;
        private String description;

        // Getters and Setters
        public String getRecommendedSplit() {
            return recommendedSplit;
        }

        public void setRecommendedSplit(String recommendedSplit) {
            this.recommendedSplit = recommendedSplit;
        }

        public double getConfidence() {
            return confidence;
        }

        public void setConfidence(double confidence) {
            this.confidence = confidence;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }
    }
}
