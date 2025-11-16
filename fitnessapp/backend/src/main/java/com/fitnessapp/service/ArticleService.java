package com.fitnessapp.service;

import com.fitnessapp.dto.ArticleDTO;
import com.fitnessapp.entity.Article;
import com.fitnessapp.mapper.ArticleMapper;
import com.fitnessapp.repository.ArticleRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class ArticleService {

    private final ArticleRepository articleRepository;
    private final ArticleMapper articleMapper;

    @Autowired
    public ArticleService(ArticleRepository articleRepository, ArticleMapper articleMapper) {
        this.articleRepository = articleRepository;
        this.articleMapper = articleMapper;
    }

    public Page<ArticleDTO> getAllPublishedArticles(Pageable pageable) {
        return articleRepository.findByIsPublishedTrue(pageable)
            .map(articleMapper::toDTO);
    }

    public Page<ArticleDTO> getFeaturedArticles(Pageable pageable) {
        return articleRepository.findByIsPublishedTrueAndIsFeaturedTrue(pageable)
            .map(articleMapper::toDTO);
    }

    public Page<ArticleDTO> getArticlesByCategory(String categoryName, Pageable pageable) {
        return articleRepository.findByCategory_Name(categoryName, pageable)
            .map(articleMapper::toDTO);
    }

    public Page<ArticleDTO> getArticlesByTag(String tagName, Pageable pageable) {
        return articleRepository.findByTagName(tagName, pageable)
            .map(articleMapper::toDTO);
    }

    public Page<ArticleDTO> searchArticles(String keyword, Pageable pageable) {
        return articleRepository.searchArticles(keyword, pageable)
            .map(articleMapper::toDTO);
    }

    public ArticleDTO getArticleById(UUID id) {
        Article article = articleRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Article not found with id: " + id));

        // Increment view count
        article.incrementViewCount();
        articleRepository.save(article);

        return articleMapper.toDTO(article);
    }

    public List<ArticleDTO> getPopularArticles() {
        return articleRepository.findTop10ByIsPublishedTrueOrderByViewCountDesc()
            .stream()
            .map(articleMapper::toDTO)
            .collect(Collectors.toList());
    }
}
