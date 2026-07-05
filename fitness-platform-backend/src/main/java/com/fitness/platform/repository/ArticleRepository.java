package com.fitness.platform.repository;

import com.fitness.platform.entity.Article;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ArticleRepository extends JpaRepository<Article, UUID> {

    Page<Article> findByIsPublishedTrue(Pageable pageable);

    Page<Article> findByCategory(String category, Pageable pageable);

    Page<Article> findByIsFeaturedTrue(Pageable pageable);

    Page<Article> findByTitleContainingIgnoreCaseOrContentContainingIgnoreCase(
            String titleKeyword, String contentKeyword, Pageable pageable);

    List<Article> findTop5ByIsPublishedTrueOrderByViewsCountDesc();

    boolean existsBySourceUrl(String sourceUrl);
}
