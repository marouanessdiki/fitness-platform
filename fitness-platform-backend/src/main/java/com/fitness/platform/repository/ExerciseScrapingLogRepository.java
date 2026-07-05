package com.fitness.platform.repository;

import com.fitness.platform.entity.ExerciseScrapingLog;
import com.fitness.platform.entity.ExerciseScrapingSource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ExerciseScrapingLogRepository extends JpaRepository<ExerciseScrapingLog, UUID> {

    List<ExerciseScrapingLog> findBySourceOrderByCreatedAtDesc(ExerciseScrapingSource source);

    Page<ExerciseScrapingLog> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<ExerciseScrapingLog> findTop10ByOrderByCreatedAtDesc();
}
