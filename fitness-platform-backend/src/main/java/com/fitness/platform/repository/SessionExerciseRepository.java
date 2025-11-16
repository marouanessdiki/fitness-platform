package com.fitness.platform.repository;

import com.fitness.platform.entity.SessionExercise;
import com.fitness.platform.entity.WorkoutSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SessionExerciseRepository extends JpaRepository<SessionExercise, UUID> {

    List<SessionExercise> findBySession(WorkoutSession session);

    @Query("SELECT se FROM SessionExercise se WHERE se.session = :session ORDER BY se.orderIndex")
    List<SessionExercise> findBySessionOrderByOrderIndex(@Param("session") WorkoutSession session);

    @Query("SELECT se FROM SessionExercise se WHERE se.session.id = :sessionId ORDER BY se.orderIndex")
    List<SessionExercise> findBySessionIdOrderByOrderIndex(@Param("sessionId") UUID sessionId);
}
