package com.fitness.platform.controller;

import com.fitness.platform.dto.ScrapingLogDTO;
import com.fitness.platform.dto.ScrapingSourceDTO;
import com.fitness.platform.dto.ScrapingSourceRequest;
import com.fitness.platform.entity.ScrapingLog;
import com.fitness.platform.service.DynamicArticleScraperService;
import com.fitness.platform.service.ScrapingManagementService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/scraping")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class ScrapingManagementController {

    @Autowired
    private ScrapingManagementService managementService;

    @Autowired
    private DynamicArticleScraperService scraperService;

    // ========== SOURCE MANAGEMENT ==========

    /**
     * Get all scraping sources
     * GET /api/admin/scraping/sources
     */
    @GetMapping("/sources")
    public ResponseEntity<List<ScrapingSourceDTO>> getAllSources() {
        List<ScrapingSourceDTO> sources = managementService.getAllSources();
        return ResponseEntity.ok(sources);
    }

    /**
     * Get active sources only
     * GET /api/admin/scraping/sources/active
     */
    @GetMapping("/sources/active")
    public ResponseEntity<List<ScrapingSourceDTO>> getActiveSources() {
        List<ScrapingSourceDTO> sources = managementService.getActiveSources();
        return ResponseEntity.ok(sources);
    }

    /**
     * Get single source
     * GET /api/admin/scraping/sources/{id}
     */
    @GetMapping("/sources/{id}")
    public ResponseEntity<ScrapingSourceDTO> getSource(@PathVariable UUID id) {
        ScrapingSourceDTO source = managementService.getSourceById(id);
        return ResponseEntity.ok(source);
    }

    /**
     * Create new scraping source
     * POST /api/admin/scraping/sources
     */
    @PostMapping("/sources")
    public ResponseEntity<ScrapingSourceDTO> createSource(@Valid @RequestBody ScrapingSourceRequest request) {
        ScrapingSourceDTO source = managementService.createSource(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(source);
    }

    /**
     * Update scraping source
     * PUT /api/admin/scraping/sources/{id}
     */
    @PutMapping("/sources/{id}")
    public ResponseEntity<ScrapingSourceDTO> updateSource(
            @PathVariable UUID id,
            @Valid @RequestBody ScrapingSourceRequest request) {
        ScrapingSourceDTO source = managementService.updateSource(id, request);
        return ResponseEntity.ok(source);
    }

    /**
     * Delete scraping source
     * DELETE /api/admin/scraping/sources/{id}
     */
    @DeleteMapping("/sources/{id}")
    public ResponseEntity<Void> deleteSource(@PathVariable UUID id) {
        managementService.deleteSource(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Toggle source active status
     * PATCH /api/admin/scraping/sources/{id}/toggle
     */
    @PatchMapping("/sources/{id}/toggle")
    public ResponseEntity<ScrapingSourceDTO> toggleSource(@PathVariable UUID id) {
        ScrapingSourceDTO source = managementService.toggleSourceActive(id);
        return ResponseEntity.ok(source);
    }

    // ========== SCRAPING OPERATIONS ==========

    /**
     * Manually trigger scraping from specific source
     * POST /api/admin/scraping/sources/{id}/scrape
     */
    @PostMapping("/sources/{id}/scrape")
    public ResponseEntity<Map<String, Object>> scrapeSource(@PathVariable UUID id) {
        ScrapingLog log = scraperService.scrapeFromSource(id);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Scraping completed");
        response.put("status", log.getStatus());
        response.put("articlesFound", log.getArticlesFound());
        response.put("articlesSaved", log.getArticlesSaved());
        response.put("articlesSkipped", log.getArticlesSkipped());
        response.put("executionTime", log.getExecutionTimeSeconds() + "s");

        return ResponseEntity.ok(response);
    }

    /**
     * Manually trigger scraping from all active sources (async)
     * POST /api/admin/scraping/scrape-all
     */
    @PostMapping("/scrape-all")
    public ResponseEntity<Map<String, Object>> scrapeAllActiveSources() {
        // Start scraping asynchronously
        scraperService.scrapeAllActiveSourcesAsync();

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Scraping started in background. Check logs for progress.");
        response.put("status", "STARTED");

        return ResponseEntity.accepted().body(response);
    }

    // ========== LOGS ==========

    /**
     * Get scraping logs with pagination
     * GET /api/admin/scraping/logs?page=0&size=20
     */
    @GetMapping("/logs")
    public ResponseEntity<Page<ScrapingLogDTO>> getScrapingLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ScrapingLogDTO> logs = managementService.getScrapingLogs(page, size);
        return ResponseEntity.ok(logs);
    }

    /**
     * Get recent logs (last 10)
     * GET /api/admin/scraping/logs/recent
     */
    @GetMapping("/logs/recent")
    public ResponseEntity<List<ScrapingLogDTO>> getRecentLogs() {
        List<ScrapingLogDTO> logs = managementService.getRecentLogs();
        return ResponseEntity.ok(logs);
    }

    /**
     * Get logs for specific source
     * GET /api/admin/scraping/sources/{id}/logs
     */
    @GetMapping("/sources/{id}/logs")
    public ResponseEntity<List<ScrapingLogDTO>> getLogsForSource(@PathVariable UUID id) {
        List<ScrapingLogDTO> logs = managementService.getLogsForSource(id);
        return ResponseEntity.ok(logs);
    }

    /**
     * Initialize default sources (one-time setup)
     * POST /api/admin/scraping/initialize
     */
    @PostMapping("/initialize")
    public ResponseEntity<Map<String, String>> initializeDefaultSources() {
        managementService.initializeDefaultSources();
        Map<String, String> response = new HashMap<>();
        response.put("message", "Default scraping sources initialized");
        return ResponseEntity.ok(response);
    }
}
