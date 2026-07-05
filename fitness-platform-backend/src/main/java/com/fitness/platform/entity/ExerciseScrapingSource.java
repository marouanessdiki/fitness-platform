package com.fitness.platform.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "exercise_scraping_sources")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseScrapingSource {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private String baseUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private boolean isActive = true;

    // Source type: HTML or JSON
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SourceType sourceType = SourceType.HTML;

    // CSS Selectors for HTML scraping
    @Column(columnDefinition = "TEXT")
    private String exerciseListSelector;

    @Column(columnDefinition = "TEXT")
    private String exerciseNameSelector;

    @Column(columnDefinition = "TEXT")
    private String exerciseDescriptionSelector;

    @Column(columnDefinition = "TEXT")
    private String exerciseInstructionsSelector;

    @Column(columnDefinition = "TEXT")
    private String exerciseImageSelector;

    @Column(columnDefinition = "TEXT")
    private String exerciseVideoSelector;

    @Column(columnDefinition = "TEXT")
    private String muscleGroupSelector;

    @Column(columnDefinition = "TEXT")
    private String equipmentSelector;

    @Column(columnDefinition = "TEXT")
    private String difficultySelector;

    // Scraping configuration
    @Column(nullable = false)
    private int crawlDelaySeconds = 5;

    @Column(nullable = false)
    private int maxExercisesPerScrape = 50;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    private LocalDateTime lastScrapedAt;

    // JSON field mappings (for JSON sources)
    @Column(columnDefinition = "TEXT")
    private String jsonNameField;

    @Column(columnDefinition = "TEXT")
    private String jsonDescriptionField;

    @Column(columnDefinition = "TEXT")
    private String jsonInstructionsField;

    @Column(columnDefinition = "TEXT")
    private String jsonImageField;

    @Column(columnDefinition = "TEXT")
    private String jsonImage2Field;

    @Column(columnDefinition = "TEXT")
    private String jsonVideoField;

    @Column(columnDefinition = "TEXT")
    private String jsonMuscleGroupsField;

    @Column(columnDefinition = "TEXT")
    private String jsonEquipmentField;

    @Column(columnDefinition = "TEXT")
    private String jsonDifficultyField;

    public enum SourceType {
        HTML, // Traditional web scraping with CSS selectors
        JSON // JSON API import with field mappings
    }
}
