package com.fitness.platform.repository;

import com.fitness.platform.entity.ScrapingSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ScrapingSourceRepository extends JpaRepository<ScrapingSource, UUID> {

    List<ScrapingSource> findByIsActiveTrue();

    List<ScrapingSource> findAllByOrderByCreatedAtDesc();
}
