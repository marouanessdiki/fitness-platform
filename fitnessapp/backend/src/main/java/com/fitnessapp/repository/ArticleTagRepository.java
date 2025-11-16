package com.fitnessapp.repository;

import com.fitnessapp.entity.ArticleTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ArticleTagRepository extends JpaRepository<ArticleTag, UUID> {
    Optional<ArticleTag> findByName(String name);
}
