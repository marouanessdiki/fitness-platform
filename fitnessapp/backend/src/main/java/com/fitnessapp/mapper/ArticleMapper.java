package com.fitnessapp.mapper;

import com.fitnessapp.dto.ArticleDTO;
import com.fitnessapp.entity.Article;
import org.springframework.stereotype.Component;

@Component
public class ArticleMapper {

    public ArticleDTO toDTO(Article article) {
        if (article == null) {
            return null;
        }

        ArticleDTO dto = new ArticleDTO();
        dto.setId(article.getId());
        dto.setTitle(article.getTitle());
        dto.setContent(article.getContent());
        dto.setSummary(article.getSummary());
        dto.setAuthor(article.getAuthor());
        dto.setSourceUrl(article.getSourceUrl());
        dto.setImageUrl(article.getImageUrl());
        dto.setCategoryName(article.getCategoryName());
        dto.setIsPublished(article.getIsPublished());
        dto.setIsFeatured(article.getIsFeatured());
        dto.setReadingTimeMinutes(article.getReadingTimeMinutes());
        dto.setViewCount(article.getViewCount());
        dto.setTags(article.getTagNames());
        dto.setPublishedAt(article.getPublishedAt());
        dto.setCreatedAt(article.getCreatedAt());
        dto.setUpdatedAt(article.getUpdatedAt());

        return dto;
    }
}
