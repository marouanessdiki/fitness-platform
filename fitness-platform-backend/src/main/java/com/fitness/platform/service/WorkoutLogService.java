package com.fitness.platform.service;

import com.fitness.platform.dto.WorkoutLogDTO;
import com.fitness.platform.entity.User;
import com.fitness.platform.entity.WorkoutLog;
import com.fitness.platform.repository.WorkoutLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WorkoutLogService {

    private final WorkoutLogRepository workoutLogRepository;

    @Transactional
    public WorkoutLogDTO.Response logWorkout(User user, WorkoutLogDTO.Request request) {
        WorkoutLog log = WorkoutLog.builder()
                .user(user)
                .programId(request.getProgramId())
                .sessionId(request.getSessionId())
                .workoutDate(request.getWorkoutDate() != null ? request.getWorkoutDate() : LocalDateTime.now())
                .exerciseName(request.getExerciseName())
                .muscleGroup(request.getMuscleGroup())
                .sets(request.getSets())
                .reps(request.getReps())
                .weight(request.getWeight())
                .durationMinutes(request.getDurationMinutes())
                .caloriesBurned(request.getCaloriesBurned())
                .difficultyRating(request.getDifficultyRating())
                .notes(request.getNotes())
                .build();

        WorkoutLog saved = workoutLogRepository.save(log);
        return mapToResponse(saved);
    }

    @Transactional
    public List<WorkoutLogDTO.Response> logWorkoutBatch(User user, List<WorkoutLogDTO.Request> requests) {
        return requests.stream()
                .map(req -> logWorkout(user, req))
                .collect(Collectors.toList());
    }

    public List<WorkoutLogDTO.Response> getUserWorkouts(UUID userId) {
        return workoutLogRepository.findByUserIdOrderByWorkoutDateDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<WorkoutLogDTO.Response> getWorkoutsByDateRange(UUID userId, LocalDateTime start, LocalDateTime end) {
        return workoutLogRepository.findByUserIdAndWorkoutDateBetween(userId, start, end)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public WorkoutLogDTO.Stats getProgressStats(UUID userId) {
        List<WorkoutLog> allLogs = workoutLogRepository.findByUserIdOrderByWorkoutDateDesc(userId);

        if (allLogs.isEmpty()) {
            return WorkoutLogDTO.Stats.builder()
                    .totalWorkouts(0)
                    .totalSets(0)
                    .totalReps(0)
                    .totalWeightLifted(BigDecimal.ZERO)
                    .totalDurationMinutes(0)
                    .currentStreak(0)
                    .thisWeekWorkouts(0)
                    .weeklyProgress(new ArrayList<>())
                    .build();
        }

        // Calculate totals
        int totalSets = allLogs.stream().mapToInt(l -> l.getSets() != null ? l.getSets() : 0).sum();
        int totalReps = allLogs.stream().mapToInt(l -> l.getReps() != null ? l.getReps() : 0).sum();
        BigDecimal totalWeight = allLogs.stream()
                .map(l -> l.getWeight() != null
                        ? l.getWeight().multiply(BigDecimal.valueOf(l.getSets() != null ? l.getSets() : 1))
                        : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int totalDuration = allLogs.stream().mapToInt(l -> l.getDurationMinutes() != null ? l.getDurationMinutes() : 0)
                .sum();

        // Count unique workout days
        Set<LocalDate> uniqueDays = allLogs.stream()
                .filter(l -> l.getWorkoutDate() != null)
                .map(l -> l.getWorkoutDate().toLocalDate())
                .collect(Collectors.toSet());

        // This week's workouts
        LocalDate startOfWeek = LocalDate.now().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        int thisWeek = (int) uniqueDays.stream()
                .filter(d -> !d.isBefore(startOfWeek))
                .count();

        // Calculate streak
        int streak = calculateStreak(uniqueDays);

        // Weekly progress (last 6 weeks)
        List<WorkoutLogDTO.WeeklyProgress> weeklyProgress = calculateWeeklyProgress(allLogs);

        return WorkoutLogDTO.Stats.builder()
                .totalWorkouts(uniqueDays.size())
                .totalSets(totalSets)
                .totalReps(totalReps)
                .totalWeightLifted(totalWeight)
                .totalDurationMinutes(totalDuration)
                .currentStreak(streak)
                .thisWeekWorkouts(thisWeek)
                .weeklyProgress(weeklyProgress)
                .build();
    }

    private int calculateStreak(Set<LocalDate> workoutDays) {
        if (workoutDays.isEmpty())
            return 0;

        List<LocalDate> sortedDays = new ArrayList<>(workoutDays);
        Collections.sort(sortedDays, Collections.reverseOrder());

        LocalDate today = LocalDate.now();
        LocalDate checkDate = today;
        int streak = 0;

        // If no workout today, start from yesterday
        if (!workoutDays.contains(today)) {
            checkDate = today.minusDays(1);
            if (!workoutDays.contains(checkDate)) {
                return 0; // Streak broken
            }
        }

        for (LocalDate day : sortedDays) {
            if (day.equals(checkDate)) {
                streak++;
                checkDate = checkDate.minusDays(1);
            } else if (day.isBefore(checkDate)) {
                break; // Gap found, streak ends
            }
        }

        return streak;
    }

    private List<WorkoutLogDTO.WeeklyProgress> calculateWeeklyProgress(List<WorkoutLog> logs) {
        Map<String, Set<LocalDate>> weeklyWorkouts = new LinkedHashMap<>();
        LocalDate today = LocalDate.now();

        // Initialize last 6 weeks
        for (int i = 5; i >= 0; i--) {
            String weekLabel = "Week " + (6 - i);
            weeklyWorkouts.put(weekLabel, new HashSet<>());
        }

        // Count workouts per week
        for (WorkoutLog log : logs) {
            if (log.getWorkoutDate() == null)
                continue;
            LocalDate workoutDate = log.getWorkoutDate().toLocalDate();

            for (int i = 5; i >= 0; i--) {
                LocalDate weekStart = today.minusWeeks(i).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                LocalDate weekEnd = weekStart.plusDays(6);

                if (!workoutDate.isBefore(weekStart) && !workoutDate.isAfter(weekEnd)) {
                    String weekLabel = "Week " + (6 - i);
                    weeklyWorkouts.get(weekLabel).add(workoutDate);
                    break;
                }
            }
        }

        return weeklyWorkouts.entrySet().stream()
                .map(e -> WorkoutLogDTO.WeeklyProgress.builder()
                        .week(e.getKey())
                        .workoutsCompleted(e.getValue().size())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteWorkout(UUID userId, UUID workoutId) {
        WorkoutLog log = workoutLogRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout log not found"));

        if (!log.getUser().getId().equals(userId)) {
            throw new RuntimeException("Not authorized to delete this workout");
        }

        workoutLogRepository.delete(log);
    }

    private WorkoutLogDTO.Response mapToResponse(WorkoutLog log) {
        return WorkoutLogDTO.Response.builder()
                .id(log.getId())
                .userId(log.getUser().getId())
                .programId(log.getProgramId())
                .sessionId(log.getSessionId())
                .workoutDate(log.getWorkoutDate())
                .exerciseName(log.getExerciseName())
                .muscleGroup(log.getMuscleGroup())
                .sets(log.getSets())
                .reps(log.getReps())
                .weight(log.getWeight())
                .durationMinutes(log.getDurationMinutes())
                .caloriesBurned(log.getCaloriesBurned())
                .difficultyRating(log.getDifficultyRating())
                .notes(log.getNotes())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
