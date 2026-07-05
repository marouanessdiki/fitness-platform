package com.fitness.platform.controller;

import com.fitness.platform.dto.NutritionDTO;
import com.fitness.platform.entity.User;
import com.fitness.platform.repository.UserRepository;
import com.fitness.platform.service.MLServiceClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.Period;

/**
 * REST Controller for nutrition-related endpoints
 * Integrates with ML service for personalized nutrition calculations
 */
@RestController
@RequestMapping("/api/nutrition")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class NutritionController {

    private final MLServiceClient mlServiceClient;
    private final UserRepository userRepository;

    /**
     * Calculate personalized nutrition plan for the authenticated user
     * GET /api/nutrition/calculate
     *
     * @param authentication Spring Security authentication object
     * @return Nutrition plan with TDEE and macro breakdown
     */
    @GetMapping("/calculate")
    public ResponseEntity<?> calculateNutrition(Authentication authentication) {
        try {
            String email = authentication.getName();
            log.info("Calculating nutrition for user: {}", email);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Check if user has completed profile
            if (!user.isProfileCompleted()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Please complete your profile before calculating nutrition plan");
            }

            // Calculate age from birth date
            int age = Period.between(user.getBirthDate(), LocalDate.now()).getYears();

            // Call ML service
            MLServiceClient.NutritionResponse mlResponse = mlServiceClient.calculateNutrition(
                    age,
                    user.getGender().toString(),
                    user.getWeight().doubleValue(),
                    user.getHeight().doubleValue(),
                    user.getExperienceLevel().toString(),
                    user.getPrimaryGoal().toString());

            if (mlResponse == null) {
                log.error("ML service returned null response for user: {}", email);
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body("Nutrition calculation service is temporarily unavailable");
            }

            // Convert to DTO
            NutritionDTO nutritionDTO = NutritionDTO.builder()
                    .tdee(mlResponse.getTdee())
                    .targetCalories(mlResponse.getTargetCalories())
                    .protein(NutritionDTO.MacroDTO.builder()
                            .grams(mlResponse.getProteinGrams())
                            .calories(mlResponse.getProteinCalories())
                            .percentage(mlResponse.getProteinPercentage())
                            .build())
                    .carbs(NutritionDTO.MacroDTO.builder()
                            .grams(mlResponse.getCarbsGrams())
                            .calories(mlResponse.getCarbsCalories())
                            .percentage(mlResponse.getCarbsPercentage())
                            .build())
                    .fats(NutritionDTO.MacroDTO.builder()
                            .grams(mlResponse.getFatsGrams())
                            .calories(mlResponse.getFatsCalories())
                            .percentage(mlResponse.getFatsPercentage())
                            .build())
                    .build();

            log.info("Successfully calculated nutrition for user {}: {} calories",
                    email, nutritionDTO.getTargetCalories());

            return ResponseEntity.ok(nutritionDTO);

        } catch (Exception e) {
            log.error("Error calculating nutrition", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error calculating nutrition: " + e.getMessage());
        }
    }

    /**
     * Get nutrition recommendations with detailed breakdown
     * GET /api/nutrition/recommend
     *
     * @param authentication Spring Security authentication object
     * @return Detailed nutrition recommendations
     */
    @GetMapping("/recommend")
    public ResponseEntity<?> getNutritionRecommendations(Authentication authentication) {
        try {
            String email = authentication.getName();
            log.info("Getting nutrition recommendations for user: {}", email);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (!user.isProfileCompleted()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Please complete your profile before getting nutrition recommendations");
            }

            int age = Period.between(user.getBirthDate(), LocalDate.now()).getYears();

            MLServiceClient.NutritionResponse mlResponse = mlServiceClient.calculateNutrition(
                    age,
                    user.getGender().toString(),
                    user.getWeight().doubleValue(),
                    user.getHeight().doubleValue(),
                    user.getExperienceLevel().toString(),
                    user.getPrimaryGoal().toString());

            if (mlResponse == null) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body("Nutrition recommendation service is temporarily unavailable");
            }

            // Build detailed recommendations response
            var recommendations = new java.util.HashMap<String, Object>();
            recommendations.put("user", new java.util.HashMap<String, Object>() {
                {
                    put("age", age);
                    put("gender", user.getGender().toString());
                    put("weight", user.getWeight());
                    put("height", user.getHeight());
                    put("experienceLevel", user.getExperienceLevel().toString());
                    put("goal", user.getPrimaryGoal().toString());
                }
            });

            recommendations.put("nutrition", NutritionDTO.builder()
                    .tdee(mlResponse.getTdee())
                    .targetCalories(mlResponse.getTargetCalories())
                    .protein(NutritionDTO.MacroDTO.builder()
                            .grams(mlResponse.getProteinGrams())
                            .calories(mlResponse.getProteinCalories())
                            .percentage(mlResponse.getProteinPercentage())
                            .build())
                    .carbs(NutritionDTO.MacroDTO.builder()
                            .grams(mlResponse.getCarbsGrams())
                            .calories(mlResponse.getCarbsCalories())
                            .percentage(mlResponse.getCarbsPercentage())
                            .build())
                    .fats(NutritionDTO.MacroDTO.builder()
                            .grams(mlResponse.getFatsGrams())
                            .calories(mlResponse.getFatsCalories())
                            .percentage(mlResponse.getFatsPercentage())
                            .build())
                    .build());

            recommendations.put("tips", getNutritionTips(user.getPrimaryGoal().toString()));

            return ResponseEntity.ok(recommendations);

        } catch (Exception e) {
            log.error("Error getting nutrition recommendations", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error getting recommendations: " + e.getMessage());
        }
    }

    /**
     * Health check for ML service availability
     * GET /api/nutrition/health
     *
     * @return ML service health status
     */
    @GetMapping("/health")
    public ResponseEntity<?> checkMLServiceHealth() {
        boolean isAvailable = mlServiceClient.isMLServiceAvailable();

        var response = new java.util.HashMap<String, Object>();
        response.put("mlServiceAvailable", isAvailable);
        response.put("status", isAvailable ? "healthy" : "unavailable");

        return ResponseEntity.ok(response);
    }

    /**
     * Search for foods in the nutrition database
     * GET /api/nutrition/foods/search
     *
     * @param q     Search query
     * @param limit Maximum number of results (default: 10)
     * @return List of matching foods
     */
    @GetMapping("/foods/search")
    public ResponseEntity<?> searchFoods(
            @RequestParam(value = "q", defaultValue = "") String q,
            @RequestParam(value = "limit", defaultValue = "10") int limit) {
        try {
            log.info("Searching foods with query: {} (limit: {})", q, limit);

            if (q == null || q.trim().isEmpty()) {
                return ResponseEntity.ok(new java.util.HashMap<String, Object>() {
                    {
                        put("foods", new java.util.ArrayList<>());
                    }
                });
            }

            String mlResponse = mlServiceClient.searchFoods(q, limit);

            if (mlResponse == null) {
                log.error("ML service returned null response for food search");
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body("Food search service is temporarily unavailable");
            }

            // Parse JSON response from ML service
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            com.fasterxml.jackson.databind.JsonNode jsonNode = mapper.readTree(mlResponse);

            log.info("Successfully searched foods, found {} results", jsonNode.get("foods").size());

            return ResponseEntity.ok(jsonNode);

        } catch (Exception e) {
            log.error("Error searching foods", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error searching foods: " + e.getMessage());
        }
    }

    /**
     * Get nutrition tips endpoint
     * GET /api/nutrition/tips
     *
     * @param authentication Spring Security authentication object
     * @return Nutrition tips based on user's goal
     */
    @GetMapping("/tips")
    public ResponseEntity<?> getNutritionTips(Authentication authentication) {
        try {
            String email = authentication.getName();
            log.info("Getting nutrition tips for user: {}", email);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            java.util.List<String> tips = getNutritionTipsByGoal(user.getPrimaryGoal().toString());

            var response = new java.util.HashMap<String, Object>();
            response.put("tips", tips);
            response.put("goal", user.getPrimaryGoal().toString());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error getting nutrition tips", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error getting nutrition tips: " + e.getMessage());
        }
    }

    /**
     * Get nutrition tips based on user's goal
     *
     * @param goal User's primary goal
     * @return List of nutrition tips
     */
    private java.util.List<String> getNutritionTips(String goal) {
        return getNutritionTipsByGoal(goal);
    }

    /**
     * Get nutrition tips based on user's goal
     *
     * @param goal User's primary goal
     * @return List of nutrition tips
     */
    private java.util.List<String> getNutritionTipsByGoal(String goal) {
        switch (goal) {
            case "MUSCLE_GAIN":
                return java.util.Arrays.asList(
                        "Eat 1.8-2.2g protein per kg for muscle gain",
                        "Spread protein across 4-5 meals throughout the day",
                        "Pre-workout: consume carbs 1-2 hours before training",
                        "Post-workout: have protein within 2 hours for optimal recovery",
                        "Stay hydrated - drink at least 3-4 liters of water daily");
            case "WEIGHT_LOSS":
                return java.util.Arrays.asList(
                        "Prioritize protein to preserve muscle mass during calorie deficit",
                        "Increase fiber intake to stay full longer",
                        "Track your calories consistently for best results",
                        "Focus on whole, unprocessed foods",
                        "Eat smaller, more frequent meals to control hunger");
            case "STRENGTH":
                return java.util.Arrays.asList(
                        "Ensure adequate protein intake (1.6-2.0g per kg)",
                        "Time carbs around workouts for optimal performance",
                        "Maintain slight calorie surplus for strength gains",
                        "Include healthy fats for hormone production");
            case "ENDURANCE":
                return java.util.Arrays.asList(
                        "Prioritize carbohydrates for sustained energy",
                        "Stay well-hydrated before, during, and after training",
                        "Include moderate protein for recovery",
                        "Eat easily digestible foods before long sessions");
            case "GENERAL_FITNESS":
            default:
                return java.util.Arrays.asList(
                        "Maintain a balanced diet with adequate protein, carbs, and healthy fats",
                        "Eat plenty of fruits and vegetables for micronutrients",
                        "Stay consistent with your nutrition plan",
                        "Allow yourself occasional treats in moderation");
        }
    }

    /**
     * Nutrition chatbot powered by Gemini AI
     * POST /api/nutrition/chat
     *
     * @param request        Chat request with message and user context
     * @param authentication Spring Security authentication object
     * @return AI-generated nutrition advice
     */
    @PostMapping("/chat")
    public ResponseEntity<?> nutritionChat(
            @RequestBody java.util.Map<String, Object> request,
            Authentication authentication) {
        try {
            String email = authentication.getName();
            log.info("Nutrition chat request from user: {}", email);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String message = (String) request.getOrDefault("message", "");
            if (message == null || message.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Message is required");
            }

            // Get user's nutrition data
            int age = java.time.Period.between(user.getBirthDate(), java.time.LocalDate.now()).getYears();
            MLServiceClient.NutritionResponse nutrition = mlServiceClient.calculateNutrition(
                    age,
                    user.getGender().toString(),
                    user.getWeight().doubleValue(),
                    user.getHeight().doubleValue(),
                    user.getExperienceLevel().toString(),
                    user.getPrimaryGoal().toString());

            // Build request for ML service
            var chatRequest = new java.util.HashMap<String, Object>();
            chatRequest.put("message", message);
            chatRequest.put("userGoal", user.getPrimaryGoal().toString());
            chatRequest.put("targetCalories", nutrition != null ? nutrition.getTargetCalories() : 2000);
            chatRequest.put("targetProtein", nutrition != null ? nutrition.getProteinGrams() : 150);
            chatRequest.put("targetCarbs", nutrition != null ? nutrition.getCarbsGrams() : 250);
            chatRequest.put("targetFats", nutrition != null ? nutrition.getFatsGrams() : 70);

            // Call ML service
            String response = mlServiceClient.chatWithNutritionBot(chatRequest);

            if (response == null) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body(new java.util.HashMap<String, String>() {
                            {
                                put("error", "Chatbot service unavailable");
                                put("response",
                                        "I'm sorry, the nutrition assistant is currently unavailable. Please try again later.");
                            }
                        });
            }

            // Parse and return response
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return ResponseEntity.ok(mapper.readTree(response));

        } catch (Exception e) {
            log.error("Error in nutrition chat", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new java.util.HashMap<String, String>() {
                        {
                            put("error", e.getMessage());
                            put("response", "Sorry, I encountered an error. Please try again.");
                        }
                    });
        }
    }
}
