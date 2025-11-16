package com.fitnessapp.service;

import com.fitnessapp.dto.ProgramGenerationRequest;
import com.fitnessapp.entity.*;
import com.fitnessapp.repository.ExerciseRepository;
import com.fitnessapp.repository.MuscleGroupRepository;
import com.fitnessapp.repository.UserRepository;
import com.fitnessapp.repository.WorkoutProgramRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProgramGeneratorService {

    private final ExerciseRepository exerciseRepository;
    private final MuscleGroupRepository muscleGroupRepository;
    private final WorkoutProgramRepository workoutProgramRepository;
    private final UserRepository userRepository;

    @Autowired
    public ProgramGeneratorService(
            ExerciseRepository exerciseRepository,
            MuscleGroupRepository muscleGroupRepository,
            WorkoutProgramRepository workoutProgramRepository,
            UserRepository userRepository) {
        this.exerciseRepository = exerciseRepository;
        this.muscleGroupRepository = muscleGroupRepository;
        this.workoutProgramRepository = workoutProgramRepository;
        this.userRepository = userRepository;
    }

    public WorkoutProgram generateProgram(UUID userId, ProgramGenerationRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found with id: " + userId));

        // Get all active exercises
        List<Exercise> availableExercises = exerciseRepository.findByIsActiveTrue();

        // Filter by difficulty level
        availableExercises = filterByDifficulty(availableExercises, request.getExperienceLevel());

        // Filter by equipment if specified
        if (request.getAvailableEquipment() != null && !request.getAvailableEquipment().isEmpty()) {
            availableExercises = filterByEquipment(availableExercises, request.getAvailableEquipment());
        }

        // Create the workout program
        WorkoutProgram program = new WorkoutProgram();
        program.setUser(user);
        program.setName(generateProgramName(request));
        program.setDescription(generateProgramDescription(request));
        program.setObjective(request.getObjective());
        program.setExperienceLevel(request.getExperienceLevel());
        program.setDaysPerWeek(request.getDaysPerWeek());
        program.setWeeksDuration(request.getWeeksDuration());
        program.setIsActive(true);
        program.setIsTemplate(false);

        // Generate workout sessions based on days per week
        List<WorkoutSession> sessions = generateWorkoutSessions(
            program,
            request.getDaysPerWeek(),
            request.getExperienceLevel(),
            request.getObjective(),
            availableExercises
        );

        sessions.forEach(program::addWorkoutSession);

        return workoutProgramRepository.save(program);
    }

    private List<Exercise> filterByDifficulty(List<Exercise> exercises, WorkoutProgram.ExperienceLevel level) {
        Exercise.DifficultyLevel targetDifficulty;

        switch (level) {
            case BEGINNER:
                targetDifficulty = Exercise.DifficultyLevel.BEGINNER;
                break;
            case INTERMEDIATE:
                targetDifficulty = Exercise.DifficultyLevel.INTERMEDIATE;
                break;
            case ADVANCED:
                targetDifficulty = Exercise.DifficultyLevel.ADVANCED;
                break;
            default:
                return exercises;
        }

        return exercises.stream()
            .filter(e -> e.getDifficultyLevel() == targetDifficulty ||
                        (level == WorkoutProgram.ExperienceLevel.INTERMEDIATE &&
                         e.getDifficultyLevel() == Exercise.DifficultyLevel.BEGINNER) ||
                        (level == WorkoutProgram.ExperienceLevel.ADVANCED &&
                         e.getDifficultyLevel() == Exercise.DifficultyLevel.INTERMEDIATE))
            .collect(Collectors.toList());
    }

    private List<Exercise> filterByEquipment(List<Exercise> exercises, List<String> availableEquipment) {
        return exercises.stream()
            .filter(e -> e.getEquipmentNames().isEmpty() ||
                        e.getEquipmentNames().stream().anyMatch(availableEquipment::contains))
            .collect(Collectors.toList());
    }

    private String generateProgramName(ProgramGenerationRequest request) {
        return String.format("%s %s Program - %d Days",
            request.getExperienceLevel().toString(),
            request.getObjective().toString().replace("_", " "),
            request.getDaysPerWeek()
        );
    }

    private String generateProgramDescription(ProgramGenerationRequest request) {
        return String.format(
            "A %d-week %s program designed for %s level athletes, " +
            "focusing on %s with %d training days per week.",
            request.getWeeksDuration(),
            request.getObjective().toString().toLowerCase().replace("_", " "),
            request.getExperienceLevel().toString().toLowerCase(),
            request.getObjective().toString().toLowerCase().replace("_", " "),
            request.getDaysPerWeek()
        );
    }

    private List<WorkoutSession> generateWorkoutSessions(
            WorkoutProgram program,
            Integer daysPerWeek,
            WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective,
            List<Exercise> availableExercises) {

        List<WorkoutSession> sessions = new ArrayList<>();

        if (daysPerWeek == 3) {
            // Full Body 3x per week
            sessions.add(createFullBodySession(program, 1, "Full Body A", availableExercises, level, objective));
            sessions.add(createFullBodySession(program, 3, "Full Body B", availableExercises, level, objective));
            sessions.add(createFullBodySession(program, 5, "Full Body C", availableExercises, level, objective));
        } else if (daysPerWeek == 4) {
            // Upper/Lower Split
            sessions.add(createUpperBodySession(program, 1, "Upper Body A", availableExercises, level, objective));
            sessions.add(createLowerBodySession(program, 2, "Lower Body A", availableExercises, level, objective));
            sessions.add(createUpperBodySession(program, 4, "Upper Body B", availableExercises, level, objective));
            sessions.add(createLowerBodySession(program, 5, "Lower Body B", availableExercises, level, objective));
        } else if (daysPerWeek == 5) {
            // Push/Pull/Legs
            sessions.add(createPushSession(program, 1, "Push A", availableExercises, level, objective));
            sessions.add(createPullSession(program, 2, "Pull A", availableExercises, level, objective));
            sessions.add(createLegsSession(program, 3, "Legs A", availableExercises, level, objective));
            sessions.add(createPushSession(program, 5, "Push B", availableExercises, level, objective));
            sessions.add(createPullSession(program, 6, "Pull B", availableExercises, level, objective));
        } else if (daysPerWeek == 6) {
            // Push/Pull/Legs x2
            sessions.add(createPushSession(program, 1, "Push A", availableExercises, level, objective));
            sessions.add(createPullSession(program, 2, "Pull A", availableExercises, level, objective));
            sessions.add(createLegsSession(program, 3, "Legs A", availableExercises, level, objective));
            sessions.add(createPushSession(program, 4, "Push B", availableExercises, level, objective));
            sessions.add(createPullSession(program, 5, "Pull B", availableExercises, level, objective));
            sessions.add(createLegsSession(program, 6, "Legs B", availableExercises, level, objective));
        }

        return sessions;
    }

    private WorkoutSession createFullBodySession(
            WorkoutProgram program, int dayOfWeek, String name,
            List<Exercise> exercises, WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective) {

        WorkoutSession session = new WorkoutSession();
        session.setProgram(program);
        session.setDayOfWeek(dayOfWeek);
        session.setName(name);
        session.setSessionType("FULL_BODY");

        List<String> targetMuscleGroups = Arrays.asList("Chest", "Back", "Legs", "Shoulders", "Arms");
        addExercisesToSession(session, exercises, targetMuscleGroups, level, objective, 5);

        return session;
    }

    private WorkoutSession createUpperBodySession(
            WorkoutProgram program, int dayOfWeek, String name,
            List<Exercise> exercises, WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective) {

        WorkoutSession session = new WorkoutSession();
        session.setProgram(program);
        session.setDayOfWeek(dayOfWeek);
        session.setName(name);
        session.setSessionType("UPPER_BODY");

        List<String> targetMuscleGroups = Arrays.asList("Chest", "Back", "Shoulders", "Arms");
        addExercisesToSession(session, exercises, targetMuscleGroups, level, objective, 6);

        return session;
    }

    private WorkoutSession createLowerBodySession(
            WorkoutProgram program, int dayOfWeek, String name,
            List<Exercise> exercises, WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective) {

        WorkoutSession session = new WorkoutSession();
        session.setProgram(program);
        session.setDayOfWeek(dayOfWeek);
        session.setName(name);
        session.setSessionType("LOWER_BODY");

        List<String> targetMuscleGroups = Arrays.asList("Legs", "Glutes", "Calves", "Core");
        addExercisesToSession(session, exercises, targetMuscleGroups, level, objective, 6);

        return session;
    }

    private WorkoutSession createPushSession(
            WorkoutProgram program, int dayOfWeek, String name,
            List<Exercise> exercises, WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective) {

        WorkoutSession session = new WorkoutSession();
        session.setProgram(program);
        session.setDayOfWeek(dayOfWeek);
        session.setName(name);
        session.setSessionType("PUSH");

        List<String> targetMuscleGroups = Arrays.asList("Chest", "Shoulders", "Triceps");
        addExercisesToSession(session, exercises, targetMuscleGroups, level, objective, 6);

        return session;
    }

    private WorkoutSession createPullSession(
            WorkoutProgram program, int dayOfWeek, String name,
            List<Exercise> exercises, WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective) {

        WorkoutSession session = new WorkoutSession();
        session.setProgram(program);
        session.setDayOfWeek(dayOfWeek);
        session.setName(name);
        session.setSessionType("PULL");

        List<String> targetMuscleGroups = Arrays.asList("Back", "Biceps");
        addExercisesToSession(session, exercises, targetMuscleGroups, level, objective, 6);

        return session;
    }

    private WorkoutSession createLegsSession(
            WorkoutProgram program, int dayOfWeek, String name,
            List<Exercise> exercises, WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective) {

        WorkoutSession session = new WorkoutSession();
        session.setProgram(program);
        session.setDayOfWeek(dayOfWeek);
        session.setName(name);
        session.setSessionType("LEGS");

        List<String> targetMuscleGroups = Arrays.asList("Legs", "Glutes", "Calves");
        addExercisesToSession(session, exercises, targetMuscleGroups, level, objective, 6);

        return session;
    }

    private void addExercisesToSession(
            WorkoutSession session,
            List<Exercise> exercises,
            List<String> targetMuscleGroups,
            WorkoutProgram.ExperienceLevel level,
            WorkoutProgram.Objective objective,
            int maxExercises) {

        int orderIndex = 0;
        Map<String, List<Exercise>> exercisesByMuscle = new HashMap<>();

        // Group exercises by muscle group
        for (Exercise exercise : exercises) {
            for (String muscleGroup : exercise.getMuscleGroupNames()) {
                exercisesByMuscle.computeIfAbsent(muscleGroup, k -> new ArrayList<>()).add(exercise);
            }
        }

        // Add exercises for each target muscle group
        for (String targetMuscle : targetMuscleGroups) {
            List<Exercise> muscleExercises = exercisesByMuscle.getOrDefault(targetMuscle, new ArrayList<>());
            if (!muscleExercises.isEmpty() && orderIndex < maxExercises) {
                Exercise selectedExercise = muscleExercises.get(new Random().nextInt(muscleExercises.size()));

                SessionExercise sessionExercise = new SessionExercise();
                sessionExercise.setSession(session);
                sessionExercise.setExercise(selectedExercise);
                sessionExercise.setOrderIndex(orderIndex++);

                // Set sets, reps, and rest based on objective and level
                setExerciseParameters(sessionExercise, objective, level);

                session.addSessionExercise(sessionExercise);
            }
        }
    }

    private void setExerciseParameters(
            SessionExercise sessionExercise,
            WorkoutProgram.Objective objective,
            WorkoutProgram.ExperienceLevel level) {

        switch (objective) {
            case MUSCLE_GAIN:
                sessionExercise.setSets(4);
                sessionExercise.setReps(10);
                sessionExercise.setRestSeconds(90);
                break;
            case STRENGTH:
                sessionExercise.setSets(5);
                sessionExercise.setReps(5);
                sessionExercise.setRestSeconds(180);
                break;
            case FAT_LOSS:
            case ENDURANCE:
                sessionExercise.setSets(3);
                sessionExercise.setReps(15);
                sessionExercise.setRestSeconds(60);
                break;
            default:
                sessionExercise.setSets(3);
                sessionExercise.setReps(12);
                sessionExercise.setRestSeconds(75);
                break;
        }

        // Adjust for experience level
        if (level == WorkoutProgram.ExperienceLevel.BEGINNER) {
            sessionExercise.setSets(Math.max(2, sessionExercise.getSets() - 1));
        } else if (level == WorkoutProgram.ExperienceLevel.ADVANCED) {
            sessionExercise.setSets(sessionExercise.getSets() + 1);
        }
    }
}
