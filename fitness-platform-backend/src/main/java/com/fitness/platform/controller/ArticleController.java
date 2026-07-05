package com.fitness.platform.controller;

import com.fitness.platform.dto.ArticleDTO;
import com.fitness.platform.dto.ArticleRequest;
import com.fitness.platform.service.ArticleScraperService;
import com.fitness.platform.service.ArticleService;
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
@RequestMapping("/api/articles")
@CrossOrigin(origins = "*")
public class ArticleController {

    @Autowired
    private ArticleService articleService;

    @Autowired
    private ArticleScraperService scraperService;

    /**
     * Get all published articles with pagination
     * GET /api/articles?page=0&size=10&sortBy=createdAt
     */
    @GetMapping
    public ResponseEntity<Page<ArticleDTO>> getAllPublishedArticles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy) {
        Page<ArticleDTO> articles = articleService.getAllPublishedArticles(page, size, sortBy);
        return ResponseEntity.ok(articles);
    }

    /**
     * Get all articles with pagination (including unpublished) - Admin only
     * GET /api/articles/all?page=0&size=20&sortBy=createdAt
     */
    @GetMapping("/all")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Page<ArticleDTO>> getAllArticles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy) {
        Page<ArticleDTO> articles = articleService.getAllArticles(page, size, sortBy);
        return ResponseEntity.ok(articles);
    }

    /**
     * Get articles by category
     * GET /api/articles/category/nutrition?page=0&size=10
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<Page<ArticleDTO>> getArticlesByCategory(
            @PathVariable String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ArticleDTO> articles = articleService.getArticlesByCategory(category, page, size);
        return ResponseEntity.ok(articles);
    }

    /**
     * Get featured articles
     * GET /api/articles/featured?page=0&size=10
     */
    @GetMapping("/featured")
    public ResponseEntity<Page<ArticleDTO>> getFeaturedArticles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ArticleDTO> articles = articleService.getFeaturedArticles(page, size);
        return ResponseEntity.ok(articles);
    }

    /**
     * Get popular articles (top 5 by views)
     * GET /api/articles/popular
     */
    @GetMapping("/popular")
    public ResponseEntity<List<ArticleDTO>> getPopularArticles() {
        List<ArticleDTO> articles = articleService.getPopularArticles();
        return ResponseEntity.ok(articles);
    }

    /**
     * Search articles by keyword
     * GET /api/articles/search?keyword=protein&page=0&size=10
     */
    @GetMapping("/search")
    public ResponseEntity<Page<ArticleDTO>> searchArticles(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ArticleDTO> articles = articleService.searchArticles(keyword, page, size);
        return ResponseEntity.ok(articles);
    }

    /**
     * Get single article by ID (increments view count)
     * GET /api/articles/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ArticleDTO> getArticleById(@PathVariable UUID id) {
        ArticleDTO article = articleService.getArticleById(id);
        return ResponseEntity.ok(article);
    }

    /**
     * Create new article - Admin only
     * POST /api/articles
     */
    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArticleDTO> createArticle(@Valid @RequestBody ArticleRequest request) {
        ArticleDTO article = articleService.createArticle(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(article);
    }

    /**
     * Update existing article - Admin only
     * PUT /api/articles/{id}
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArticleDTO> updateArticle(
            @PathVariable UUID id,
            @Valid @RequestBody ArticleRequest request) {
        ArticleDTO article = articleService.updateArticle(id, request);
        return ResponseEntity.ok(article);
    }

    /**
     * Delete article - Admin only
     * DELETE /api/articles/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteArticle(@PathVariable UUID id) {
        articleService.deleteArticle(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Toggle featured status - Admin only
     * PATCH /api/articles/{id}/featured
     */
    @PatchMapping("/{id}/featured")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArticleDTO> toggleFeatured(@PathVariable UUID id) {
        ArticleDTO article = articleService.toggleFeatured(id);
        return ResponseEntity.ok(article);
    }

    /**
     * Toggle published status - Admin only
     * PATCH /api/articles/{id}/published
     */
    @PatchMapping("/{id}/published")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArticleDTO> togglePublished(@PathVariable UUID id) {
        ArticleDTO article = articleService.togglePublished(id);
        return ResponseEntity.ok(article);
    }

    /**
     * Manually trigger article scraping - Admin only
     * POST /api/articles/scrape
     */
    @PostMapping("/scrape")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, String>> manualScrape() {
        scraperService.manualScrape();
        Map<String, String> response = new HashMap<>();
        response.put("message", "Article scraping initiated. Check logs for progress.");
        return ResponseEntity.ok(response);
    }
}
