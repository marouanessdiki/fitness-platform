package com.fitnessapp.repository;

import com.fitnessapp.entity.Exercise;
import com.fitnessapp.entity.MuscleGroup;
import com.fitnessapp.entity.Equipment;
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
public interface ExerciseRepository extends JpaRepository<Exercise, UUID> {

    Page<Exercise> findByIsActiveTrue(Pageable pageable);

    Page<Exercise> findByDifficultyLevel(Exercise.DifficultyLevel difficultyLevel, Pageable pageable);

    @Query("SELECT e FROM Exercise e JOIN e.muscleGroups mg WHERE mg.id = :muscleGroupId AND e.isActive = true")
    Page<Exercise> findByMuscleGroupId(@Param("muscleGroupId") UUID muscleGroupId, Pageable pageable);

    @Query("SELECT e FROM Exercise e JOIN e.equipment eq WHERE eq.id = :equipmentId AND e.isActive = true")
    Page<Exercise> findByEquipmentId(@Param("equipmentId") UUID equipmentId, Pageable pageable);

    @Query("SELECT e FROM Exercise e WHERE LOWER(e.name) LIKE LOWER(CONCAT('%', :name, '%')) AND e.isActive = true")
    Page<Exercise> findByNameContainingIgnoreCase(@Param("name") String name, Pageable pageable);

    @Query("SELECT e FROM Exercise e WHERE LOWER(e.name) LIKE LOWER(CONCAT('%', :name, '%')) OR LOWER(e.description) LIKE LOWER(CONCAT('%', :name, '%')) AND e.isActive = true")
    Page<Exercise> findByNameOrDescriptionContainingIgnoreCase(@Param("name") String name, Pageable pageable);

    @Query("SELECT e FROM Exercise e JOIN e.muscleGroups mg WHERE mg.name = :muscleGroupName AND e.isActive = true")
    List<Exercise> findByMuscleGroupName(@Param("muscleGroupName") String muscleGroupName);

    @Query("SELECT e FROM Exercise e JOIN e.equipment eq WHERE eq.name = :equipmentName AND e.isActive = true")
    List<Exercise> findByEquipmentName(@Param("equipmentName") String equipmentName);

    @Query("SELECT e FROM Exercise e WHERE e.isActive = true ORDER BY e.name")
    List<Exercise> findAllActiveExercises();

    @Query("SELECT DISTINCT e.difficultyLevel FROM Exercise e WHERE e.isActive = true")
    List<Exercise.DifficultyLevel> findAllDifficultyLevels();

    @Query("SELECT COUNT(e) FROM Exercise e WHERE e.isActive = true")
    long countActiveExercises();

    boolean existsByNameIgnoreCase(String name);

    @Query("SELECT e FROM Exercise e JOIN e.muscleGroups mg WHERE LOWER(mg.name) = LOWER(:muscleGroupName) AND e.isActive = true")
    Page<Exercise> findByMuscleGroups_Name(@Param("muscleGroupName") String muscleGroupName, Pageable pageable);

    @Query("SELECT e FROM Exercise e WHERE (LOWER(e.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(e.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND e.isActive = true")
    Page<Exercise> searchExercises(@Param("keyword") String keyword, Pageable pageable);
}