package com.fitnessapp.repository;

import com.fitnessapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("SELECT u FROM User u WHERE u.oauthProvider = :provider AND u.oauthId = :oauthId")
    Optional<User> findByOAuthProviderAndOAuthId(@Param("provider") String provider, @Param("oauthId") String oauthId);

    @Query("SELECT u FROM User u WHERE u.isActive = true AND u.emailVerified = true")
    java.util.List<User> findActiveVerifiedUsers();

    @Query("SELECT COUNT(u) FROM User u WHERE u.isActive = true")
    long countActiveUsers();

    @Query("SELECT u FROM User u WHERE u.experienceLevel = :level AND u.isActive = true")
    java.util.List<User> findByExperienceLevel(@Param("level") User.ExperienceLevel level);

    @Query("SELECT u FROM User u WHERE u.primaryGoal = :goal AND u.isActive = true")
    java.util.List<User> findByPrimaryGoal(@Param("goal") User.Goal goal);
}