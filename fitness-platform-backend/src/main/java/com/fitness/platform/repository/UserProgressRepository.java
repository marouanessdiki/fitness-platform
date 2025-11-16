package com.fitness.platform.repository;

import com.fitness.platform.entity.UserProgress;
import com.fitness.platform.entity.User;
import com.fitness.platform.entity.SessionExercise;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface UserProgressRepository extends JpaRepository<UserProgress, UUID> {

    Page<UserProgress> findByUser(User user, Pageable pageable);

    List<UserProgress> findByUserAndWorkoutDate(User user, LocalDate workoutDate);

    @Query("SELECT up FROM UserProgress up WHERE up.user = :user ORDER BY up.workoutDate DESC")
    List<UserProgress> findByUserOrderByWorkoutDateDesc(@Param("user") User user);

    @Query("SELECT up FROM UserProgress up WHERE up.user.id = :userId ORDER BY up.workoutDate DESC")
    List<UserProgress> findByUserIdOrderByWorkoutDateDesc(@Param("userId") UUID userId);

    @Query("SELECT up FROM UserProgress up WHERE up.user = :user AND up.workoutDate BETWEEN :startDate AND :endDate ORDER BY up.workoutDate")
    List<UserProgress> findByUserAndDateRange(@Param("user") User user, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT up FROM UserProgress up WHERE up.sessionExercise = :sessionExercise AND up.user = :user ORDER BY up.workoutDate DESC")
    List<UserProgress> findBySessionExerciseAndUser(@Param("sessionExercise") SessionExercise sessionExercise, @Param("user") User user);
}
