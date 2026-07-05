package com.fitness.platform.controller;

import com.fitness.platform.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.io.StringWriter;
import java.io.PrintWriter;

@RestController
@RequestMapping("/api/admin/export")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class DataExportController {

    private final UserRepository userRepository;
    private final WorkoutLogRepository workoutLogRepository;
    private final NutritionLogRepository nutritionLogRepository;

    @GetMapping("/users")
    public ResponseEntity<String> exportUsers() {
        var users = userRepository.findAll();
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);

        // CSV Header
        pw.println("id,email,age,gender,weight,height,bmi,experienceLevel,primaryGoal");

        // Data rows
        users.forEach(user -> {
            int age = java.time.Period.between(user.getBirthDate(), java.time.LocalDate.now()).getYears();
            double bmi = user.getWeight().doubleValue() / Math.pow(user.getHeight().doubleValue() / 100, 2);

            pw.printf("%s,%s,%d,%s,%.2f,%.2f,%.2f,%s,%s%n",
                    user.getId(), user.getEmail(), age, user.getGender(),
                    user.getWeight(), user.getHeight(), bmi,
                    user.getExperienceLevel(), user.getPrimaryGoal());
        });

        return ResponseEntity.ok()
                .header("Content-Type", "text/csv")
                .header("Content-Disposition", "attachment; filename=users.csv")
                .body(sw.toString());
    }

    @GetMapping("/workouts")
    public ResponseEntity<String> exportWorkouts() {
        var workouts = workoutLogRepository.findAll();
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);

        pw.println("userId,exerciseName,muscleGroup,sets,reps,weight,durationMinutes,difficultyRating");

        workouts.forEach(w -> {
            pw.printf("%s,%s,%s,%d,%d,%.2f,%d,%d%n",
                    w.getUser().getId(), w.getExerciseName(), w.getMuscleGroup(),
                    w.getSets(), w.getReps(), w.getWeight(),
                    w.getDurationMinutes(), w.getDifficultyRating());
        });

        return ResponseEntity.ok()
                .header("Content-Type", "text/csv")
                .header("Content-Disposition", "attachment; filename=workouts.csv")
                .body(sw.toString());
    }

    @GetMapping("/nutrition")
    public ResponseEntity<String> exportNutrition() {
        var nutritionLogs = nutritionLogRepository.findAll();
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);

        pw.println("userId,date,calories,protein,carbs,fats,dailyWeight");

        nutritionLogs.forEach(n -> {
            pw.printf("%s,%s,%.2f,%.2f,%.2f,%.2f,%.2f%n",
                    n.getUser().getId(), n.getDate(), n.getCalories(),
                    n.getProtein(), n.getCarbs(), n.getFats(), n.getDailyWeight());
        });

        return ResponseEntity.ok()
                .header("Content-Type", "text/csv")
                .header("Content-Disposition", "attachment; filename=nutrition.csv")
                .body(sw.toString());
    }
}
