package com.fitness.platform.service;

import com.fitness.platform.dto.ScrapingLogDTO;
import com.fitness.platform.dto.ScrapingSourceDTO;
import com.fitness.platform.dto.ScrapingSourceRequest;
import com.fitness.platform.entity.ScrapingLog;
import com.fitness.platform.entity.ScrapingSource;
import com.fitness.platform.repository.ScrapingLogRepository;
import com.fitness.platform.repository.ScrapingSourceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ScrapingManagementService {

    @Autowired
    private ScrapingSourceRepository sourceRepository;

    @Autowired
    private ScrapingLogRepository logRepository;

    /**
     * Get all scraping sources
     */
    public List<ScrapingSourceDTO> getAllSources() {
        return sourceRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::convertSourceToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get active scraping sources only
     */
    public List<ScrapingSourceDTO> getActiveSources() {
        return sourceRepository.findByIsActiveTrue().stream()
                .map(this::convertSourceToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get single source by ID
     */
    public ScrapingSourceDTO getSourceById(UUID id) {
        ScrapingSource source = sourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Scraping source not found: " + id));
        return convertSourceToDTO(source);
    }

    /**
     * Create new scraping source
     */
    @Transactional
    public ScrapingSourceDTO createSource(ScrapingSourceRequest request) {
        ScrapingSource source = new ScrapingSource();
        updateSourceFromRequest(source, request);
        ScrapingSource saved = sourceRepository.save(source);
        return convertSourceToDTO(saved);
    }

    /**
     * Update existing scraping source
     */
    @Transactional
    public ScrapingSourceDTO updateSource(UUID id, ScrapingSourceRequest request) {
        ScrapingSource source = sourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Scraping source not found: " + id));
        updateSourceFromRequest(source, request);
        ScrapingSource updated = sourceRepository.save(source);
        return convertSourceToDTO(updated);
    }

    /**
     * Delete scraping source
     */
    @Transactional
    public void deleteSource(UUID id) {
        sourceRepository.deleteById(id);
    }

    /**
     * Toggle source active status
     */
    @Transactional
    public ScrapingSourceDTO toggleSourceActive(UUID id) {
        ScrapingSource source = sourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Scraping source not found: " + id));
        source.setIsActive(!source.getIsActive());
        ScrapingSource updated = sourceRepository.save(source);
        return convertSourceToDTO(updated);
    }

    /**
     * Get scraping logs with pagination
     */
    public Page<ScrapingLogDTO> getScrapingLogs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ScrapingLog> logs = logRepository.findAllByOrderByCreatedAtDesc(pageable);
        return logs.map(this::convertLogToDTO);
    }

    /**
     * Get recent scraping logs (last 10)
     */
    public List<ScrapingLogDTO> getRecentLogs() {
        return logRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .map(this::convertLogToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get logs for specific source
     */
    public List<ScrapingLogDTO> getLogsForSource(UUID sourceId) {
        ScrapingSource source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("Scraping source not found: " + sourceId));
        return logRepository.findBySourceOrderByCreatedAtDesc(source).stream()
                .map(this::convertLogToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Initialize default sources if none exist
     */
    @Transactional
    public void initializeDefaultSources() {
        if (sourceRepository.count() == 0) {
            // Men's Health Fitness
            ScrapingSource mensHealth = new ScrapingSource();
            mensHealth.setName("Men's Health - Fitness");
            mensHealth.setBaseUrl("https://www.menshealth.com/fitness/");
            mensHealth.setArticleListSelector("a[href*='/fitness/a']");
            mensHealth.setArticleUrlPattern("/fitness/a");
            mensHealth.setCategory("Fitness");
            mensHealth.setIsActive(true);
            mensHealth.setMaxArticlesPerRun(3);
            mensHealth.setScrapingIntervalHours(24);
            sourceRepository.save(mensHealth);

            // Bodybuilding.com
            ScrapingSource bodybuilding = new ScrapingSource();
            bodybuilding.setName("Bodybuilding.com - Articles");
            bodybuilding.setBaseUrl("https://www.bodybuilding.com/content/");
            bodybuilding.setArticleListSelector("a.bb-list__link, a[href*='/content/']");
            bodybuilding.setArticleUrlPattern("/content/");
            bodybuilding.setCategory("Training");
            bodybuilding.setIsActive(true);
            bodybuilding.setMaxArticlesPerRun(3);
            bodybuilding.setScrapingIntervalHours(24);
            sourceRepository.save(bodybuilding);
        }
    }

    // Helper methods
    private void updateSourceFromRequest(ScrapingSource source, ScrapingSourceRequest request) {
        source.setName(request.getName());
        source.setBaseUrl(request.getBaseUrl());
        source.setArticleListSelector(request.getArticleListSelector());
        source.setArticleUrlPattern(request.getArticleUrlPattern());
        source.setCategory(request.getCategory());
        source.setIsActive(request.getIsActive());
        source.setMaxArticlesPerRun(request.getMaxArticlesPerRun());
        source.setScrapingIntervalHours(request.getScrapingIntervalHours());
    }

    private ScrapingSourceDTO convertSourceToDTO(ScrapingSource source) {
        return ScrapingSourceDTO.builder()
                .id(source.getId())
                .name(source.getName())
                .baseUrl(source.getBaseUrl())
                .articleListSelector(source.getArticleListSelector())
                .articleUrlPattern(source.getArticleUrlPattern())
                .category(source.getCategory())
                .isActive(source.getIsActive())
                .maxArticlesPerRun(source.getMaxArticlesPerRun())
                .scrapingIntervalHours(source.getScrapingIntervalHours())
                .lastScrapedAt(source.getLastScrapedAt())
                .totalArticlesScraped(source.getTotalArticlesScraped())
                .successRate(source.getSuccessRate())
                .createdAt(source.getCreatedAt())
                .updatedAt(source.getUpdatedAt())
                .build();
    }

    private ScrapingLogDTO convertLogToDTO(ScrapingLog log) {
        return ScrapingLogDTO.builder()
                .id(log.getId())
                .sourceId(log.getSource() != null ? log.getSource().getId() : null)
                .sourceName(log.getSource() != null ? log.getSource().getName() : "Unknown")
                .status(log.getStatus())
                .articlesFound(log.getArticlesFound())
                .articlesSaved(log.getArticlesSaved())
                .articlesSkipped(log.getArticlesSkipped())
                .errorMessage(log.getErrorMessage())
                .executionTimeSeconds(log.getExecutionTimeSeconds())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
