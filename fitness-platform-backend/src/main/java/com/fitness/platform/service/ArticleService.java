package com.fitness.platform.service;

import com.fitness.platform.dto.ArticleDTO;
import com.fitness.platform.dto.ArticleRequest;
import com.fitness.platform.entity.Article;
import com.fitness.platform.repository.ArticleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ArticleService {

    @Autowired
    private ArticleRepository articleRepository;

    /**
     * Get all articles with pagination (including unpublished) - Admin only
     */
    public Page<ArticleDTO> getAllArticles(int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, sortBy));
        Page<Article> articles = articleRepository.findAll(pageable);
        return articles.map(this::convertToDTO);
    }

    /**
     * Get all published articles with pagination
     */
    public Page<ArticleDTO> getAllPublishedArticles(int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, sortBy));
        Page<Article> articles = articleRepository.findByIsPublishedTrue(pageable);
        return articles.map(this::convertToDTO);
    }

    /**
     * Get articles by category
     */
    public Page<ArticleDTO> getArticlesByCategory(String category, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Article> articles = articleRepository.findByCategory(category, pageable);
        return articles.map(this::convertToDTO);
    }

    /**
     * Get featured articles
     */
    public Page<ArticleDTO> getFeaturedArticles(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Article> articles = articleRepository.findByIsFeaturedTrue(pageable);
        return articles.map(this::convertToDTO);
    }

    /**
     * Search articles by keyword
     */
    public Page<ArticleDTO> searchArticles(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Article> articles = articleRepository.findByTitleContainingIgnoreCaseOrContentContainingIgnoreCase(
                keyword, keyword, pageable);
        return articles.map(this::convertToDTO);
    }

    /**
     * Get popular articles (top 5 by views)
     */
    public List<ArticleDTO> getPopularArticles() {
        List<Article> articles = articleRepository.findTop5ByIsPublishedTrueOrderByViewsCountDesc();
        return articles.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get single article by ID and increment views
     */
    @Transactional
    public ArticleDTO getArticleById(UUID id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found: " + id));

        // Increment view count
        article.incrementViews();
        articleRepository.save(article);

        return convertToDTO(article);
    }

    /**
     * Create new article
     */
    @Transactional
    public ArticleDTO createArticle(ArticleRequest request) {
        Article article = new Article();
        updateArticleFromRequest(article, request);

        Article savedArticle = articleRepository.save(article);
        return convertToDTO(savedArticle);
    }

    /**
     * Update existing article
     */
    @Transactional
    public ArticleDTO updateArticle(UUID id, ArticleRequest request) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found: " + id));

        updateArticleFromRequest(article, request);

        Article updatedArticle = articleRepository.save(article);
        return convertToDTO(updatedArticle);
    }

    /**
     * Delete article
     */
    @Transactional
    public void deleteArticle(UUID id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found: " + id));
        articleRepository.delete(article);
    }

    /**
     * Toggle featured status
     */
    @Transactional
    public ArticleDTO toggleFeatured(UUID id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found: " + id));
        article.setIsFeatured(!article.getIsFeatured());
        Article updated = articleRepository.save(article);
        return convertToDTO(updated);
    }

    /**
     * Toggle published status
     */
    @Transactional
    public ArticleDTO togglePublished(UUID id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found: " + id));
        article.setIsPublished(!article.getIsPublished());
        Article updated = articleRepository.save(article);
        return convertToDTO(updated);
    }

    // Helper methods
    private void updateArticleFromRequest(Article article, ArticleRequest request) {
        article.setTitle(request.getTitle());
        article.setContent(request.getContent());
        article.setSummary(request.getSummary());
        article.setSourceUrl(request.getSourceUrl());
        article.setAuthor(request.getAuthor());
        article.setPublishedDate(request.getPublishedDate());
        article.setImageUrl(request.getImageUrl());
        article.setCategory(request.getCategory());
        article.setReadTimeMinutes(request.getReadTimeMinutes());

        // Convert tags list to comma-separated string
        if (request.getTags() != null && !request.getTags().isEmpty()) {
            article.setTags(String.join(",", request.getTags()));
        } else {
            article.setTags(null);
        }

        if (request.getIsFeatured() != null) {
            article.setIsFeatured(request.getIsFeatured());
        }

        if (request.getIsPublished() != null) {
            article.setIsPublished(request.getIsPublished());
        }
    }

    private ArticleDTO convertToDTO(Article article) {
        ArticleDTO dto = ArticleDTO.builder()
                .id(article.getId())
                .title(article.getTitle())
                .content(article.getContent())
                .summary(article.getSummary())
                .sourceUrl(article.getSourceUrl())
                .author(article.getAuthor())
                .publishedDate(article.getPublishedDate())
                .imageUrl(article.getImageUrl())
                .category(article.getCategory())
                .readTimeMinutes(article.getReadTimeMinutes())
                .isFeatured(article.getIsFeatured())
                .isPublished(article.getIsPublished())
                .viewsCount(article.getViewsCount())
                .createdAt(article.getCreatedAt())
                .updatedAt(article.getUpdatedAt())
                .scrapedAt(article.getScrapedAt())
                .build();

        // Convert comma-separated tags to list
        if (article.getTags() != null && !article.getTags().isEmpty()) {
            dto.setTags(Arrays.asList(article.getTags().split(",")));
        }

        return dto;
    }
}
