package com.fitness.platform.repository;

import com.fitness.platform.entity.NutritionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface NutritionLogRepository extends JpaRepository<NutritionLog, UUID> {
    List<NutritionLog> findByUserId(UUID userId);
}
