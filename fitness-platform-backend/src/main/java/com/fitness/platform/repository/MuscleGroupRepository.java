package com.fitness.platform.repository;

import com.fitness.platform.entity.MuscleGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MuscleGroupRepository extends JpaRepository<MuscleGroup, UUID> {

    boolean existsByNameIgnoreCase(String name);

    Optional<MuscleGroup> findByNameIgnoreCase(String name);

    @Query("SELECT mg FROM MuscleGroup mg ORDER BY mg.name")
    List<MuscleGroup> findAllOrderByName();

    @Query("SELECT mg FROM MuscleGroup mg JOIN mg.exercises e WHERE e.isActive = true GROUP BY mg.id ORDER BY mg.name")
    List<MuscleGroup> findMuscularGroupsWithActiveExercises();
}
