package com.fitness.platform.repository;

import com.fitness.platform.entity.ScrapingLog;
import com.fitness.platform.entity.ScrapingSource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ScrapingLogRepository extends JpaRepository<ScrapingLog, UUID> {

    Page<ScrapingLog> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<ScrapingLog> findBySourceOrderByCreatedAtDesc(ScrapingSource source);

    List<ScrapingLog> findTop10ByOrderByCreatedAtDesc();
}
