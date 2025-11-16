package com.fitness.platform.repository;

import com.fitness.platform.entity.WorkoutProgram;
import com.fitness.platform.entity.User;
import com.fitness.platform.entity.ExperienceLevel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkoutProgramRepository extends JpaRepository<WorkoutProgram, UUID> {

    Page<WorkoutProgram> findByUser(User user, Pageable pageable);

    Page<WorkoutProgram> findByUserAndIsActiveTrue(User user, Pageable pageable);

    List<WorkoutProgram> findByUserAndIsActiveTrue(User user);

    Optional<WorkoutProgram> findByIdAndUser(UUID id, User user);

    @Query("SELECT wp FROM WorkoutProgram wp WHERE wp.user = :user AND wp.isActive = true ORDER BY wp.updatedAt DESC")
    List<WorkoutProgram> findActiveProgramsByUserOrderByUpdatedAt(@Param("user") User user);

    @Query("SELECT wp FROM WorkoutProgram wp WHERE wp.isTemplate = true AND wp.isActive = true")
    List<WorkoutProgram> findActiveTemplates();

    @Query("SELECT wp FROM WorkoutProgram wp WHERE wp.objective = :objective AND wp.isActive = true")
    List<WorkoutProgram> findByObjective(@Param("objective") WorkoutProgram.Objective objective);

    @Query("SELECT wp FROM WorkoutProgram wp WHERE wp.experienceLevel = :level AND wp.isActive = true")
    List<WorkoutProgram> findByExperienceLevel(@Param("level") ExperienceLevel level);

    @Query("SELECT COUNT(wp) FROM WorkoutProgram wp WHERE wp.user = :user AND wp.isActive = true")
    long countActiveProgramsByUser(@Param("user") User user);

    @Query("SELECT wp FROM WorkoutProgram wp WHERE wp.user.id = :userId AND wp.isActive = true")
    List<WorkoutProgram> findActiveProgramsByUserId(@Param("userId") UUID userId);
}
