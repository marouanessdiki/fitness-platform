package com.fitness.platform.repository;

import com.fitness.platform.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, UUID> {

    boolean existsByNameIgnoreCase(String name);

    Optional<Equipment> findByNameIgnoreCase(String name);

    @Query("SELECT eq FROM Equipment eq ORDER BY eq.name")
    List<Equipment> findAllOrderByName();

    @Query("SELECT eq FROM Equipment eq JOIN eq.exercises e WHERE e.isActive = true GROUP BY eq.id ORDER BY eq.name")
    List<Equipment> findEquipmentWithActiveExercises();
}
