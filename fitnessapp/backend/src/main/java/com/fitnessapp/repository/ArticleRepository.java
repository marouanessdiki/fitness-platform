package com.fitnessapp.repository;

import com.fitnessapp.entity.Article;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ArticleRepository extends JpaRepository<Article, UUID> {

    Page<Article> findByIsPublishedTrue(Pageable pageable);

    Page<Article> findByIsPublishedTrueAndIsFeaturedTrue(Pageable pageable);

    Page<Article> findByCategory_Name(String categoryName, Pageable pageable);

    @Query("SELECT a FROM Article a JOIN a.tags t WHERE t.name = :tagName AND a.isPublished = true")
    Page<Article> findByTagName(@Param("tagName") String tagName, Pageable pageable);

    @Query("SELECT a FROM Article a WHERE LOWER(a.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(a.content) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Article> searchArticles(@Param("keyword") String keyword, Pageable pageable);

    List<Article> findTop10ByIsPublishedTrueOrderByViewCountDesc();
}
