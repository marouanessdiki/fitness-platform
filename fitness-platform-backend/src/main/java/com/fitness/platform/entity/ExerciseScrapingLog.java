package com.fitness.platform.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "exercise_scraping_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseScrapingLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_id", nullable = false)
    private ExerciseScrapingSource source;

    @Column(nullable = false)
    private String status; // SUCCESS, FAILED, PARTIAL, IN_PROGRESS

    @Column(nullable = false)
    private int exercisesFound = 0;

    @Column(nullable = false)
    private int exercisesSaved = 0;

    @Column(nullable = false)
    private int exercisesSkipped = 0;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    @Column(nullable = false)
    private long executionTimeSeconds = 0;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public ExerciseScrapingLog(ExerciseScrapingSource source, String status) {
        this.source = source;
        this.status = status;
    }
}
