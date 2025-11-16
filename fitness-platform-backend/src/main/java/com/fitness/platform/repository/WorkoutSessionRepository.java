package com.fitness.platform.repository;

import com.fitness.platform.entity.WorkoutSession;
import com.fitness.platform.entity.WorkoutProgram;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkoutSessionRepository extends JpaRepository<WorkoutSession, UUID> {

    List<WorkoutSession> findByProgram(WorkoutProgram program);

    @Query("SELECT ws FROM WorkoutSession ws WHERE ws.program = :program ORDER BY ws.dayOfWeek")
    List<WorkoutSession> findByProgramOrderByDayOfWeek(@Param("program") WorkoutProgram program);

    Optional<WorkoutSession> findByProgramAndDayOfWeek(WorkoutProgram program, Integer dayOfWeek);

    @Query("SELECT ws FROM WorkoutSession ws WHERE ws.program.id = :programId ORDER BY ws.dayOfWeek")
    List<WorkoutSession> findByProgramIdOrderByDayOfWeek(@Param("programId") UUID programId);
}
