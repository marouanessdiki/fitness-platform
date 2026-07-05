package com.fitness.platform.repository;

import com.fitness.platform.entity.ExerciseScrapingSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ExerciseScrapingSourceRepository extends JpaRepository<ExerciseScrapingSource, UUID> {

    List<ExerciseScrapingSource> findByIsActiveTrue();

    boolean existsByName(String name);
}
