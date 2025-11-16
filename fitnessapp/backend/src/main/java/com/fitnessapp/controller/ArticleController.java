package com.fitnessapp.controller;

import com.fitnessapp.dto.ArticleDTO;
import com.fitnessapp.service.ArticleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/articles")
@CrossOrigin(origins = "*")
public class ArticleController {

    private final ArticleService articleService;

    @Autowired
    public ArticleController(ArticleService articleService) {
        this.articleService = articleService;
    }

    @GetMapping
    public ResponseEntity<Page<ArticleDTO>> getAllPublishedArticles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ArticleDTO> articles = articleService.getAllPublishedArticles(pageable);

        return ResponseEntity.ok(articles);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ArticleDTO> getArticleById(@PathVariable UUID id) {
        ArticleDTO article = articleService.getArticleById(id);
        return ResponseEntity.ok(article);
    }

    @GetMapping("/featured")
    public ResponseEntity<Page<ArticleDTO>> getFeaturedArticles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ArticleDTO> articles = articleService.getFeaturedArticles(pageable);

        return ResponseEntity.ok(articles);
    }

    @GetMapping("/popular")
    public ResponseEntity<List<ArticleDTO>> getPopularArticles() {
        List<ArticleDTO> articles = articleService.getPopularArticles();
        return ResponseEntity.ok(articles);
    }

    @GetMapping("/category/{categoryName}")
    public ResponseEntity<Page<ArticleDTO>> getArticlesByCategory(
            @PathVariable String categoryName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ArticleDTO> articles = articleService.getArticlesByCategory(categoryName, pageable);

        return ResponseEntity.ok(articles);
    }

    @GetMapping("/tag/{tagName}")
    public ResponseEntity<Page<ArticleDTO>> getArticlesByTag(
            @PathVariable String tagName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ArticleDTO> articles = articleService.getArticlesByTag(tagName, pageable);

        return ResponseEntity.ok(articles);
    }

    @GetMapping("/search")
    public ResponseEntity<Page<ArticleDTO>> searchArticles(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ArticleDTO> articles = articleService.searchArticles(keyword, pageable);

        return ResponseEntity.ok(articles);
    }
}
