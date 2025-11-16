package com.fitnessapp.repository;

import com.fitnessapp.entity.SessionExercise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface SessionExerciseRepository extends JpaRepository<SessionExercise, UUID> {
}
