package com.fitnessapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "article_categories")
public class ArticleCategory {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id = UUID.randomUUID();

    @NotBlank
    @Column(unique = true, nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_category_id")
    private ArticleCategory parentCategory;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "category")
    private List<Article> articles = new ArrayList<>();

    @OneToMany(mappedBy = "parentCategory")
    private List<ArticleCategory> subCategories = new ArrayList<>();

    // Constructors
    public ArticleCategory() {}

    public ArticleCategory(String name) {
        this.name = name;
    }

    public ArticleCategory(String name, String description) {
        this.name = name;
        this.description = description;
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ArticleCategory getParentCategory() {
        return parentCategory;
    }

    public void setParentCategory(ArticleCategory parentCategory) {
        this.parentCategory = parentCategory;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public List<Article> getArticles() {
        return articles;
    }

    public void setArticles(List<Article> articles) {
        this.articles = articles;
    }

    public List<ArticleCategory> getSubCategories() {
        return subCategories;
    }

    public void setSubCategories(List<ArticleCategory> subCategories) {
        this.subCategories = subCategories;
    }

    // Helper methods
    public void addArticle(Article article) {
        articles.add(article);
        article.setCategory(this);
    }

    public void removeArticle(Article article) {
        articles.remove(article);
        article.setCategory(null);
    }

    public void addSubCategory(ArticleCategory subCategory) {
        subCategories.add(subCategory);
        subCategory.setParentCategory(this);
    }

    public void removeSubCategory(ArticleCategory subCategory) {
        subCategories.remove(subCategory);
        subCategory.setParentCategory(null);
    }

    public boolean isRootCategory() {
        return parentCategory == null;
    }

    public boolean hasSubCategories() {
        return !subCategories.isEmpty();
    }
}