package com.fitness.platform.repository;

import com.fitness.platform.entity.WorkoutLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface WorkoutLogRepository extends JpaRepository<WorkoutLog, UUID> {
    List<WorkoutLog> findByUserId(UUID userId);

    List<WorkoutLog> findByUserIdOrderByWorkoutDateDesc(UUID userId);

    List<WorkoutLog> findByUserIdAndWorkoutDateBetween(UUID userId, LocalDateTime start, LocalDateTime end);

    List<WorkoutLog> findByUserIdAndProgramId(UUID userId, UUID programId);

    List<WorkoutLog> findByUserIdAndSessionId(UUID userId, UUID sessionId);
}
