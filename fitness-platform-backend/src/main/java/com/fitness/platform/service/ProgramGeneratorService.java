package com.fitness.platform.service;

import com.fitness.platform.dto.*;
import com.fitness.platform.entity.*;
import com.fitness.platform.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProgramGeneratorService {

    private final WorkoutProgramRepository programRepository;
    private final WorkoutSessionRepository sessionRepository;
    private final SessionExerciseRepository sessionExerciseRepository;
    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;
    private final MLServiceClient mlServiceClient;

    @Transactional
    public WorkoutProgramDTO generateProgram(ProgramGenerationRequest request, UUID userId) {
        log.info("Generating program for user: {}, goal: {}, days: {}", userId, request.getGoal(),
                request.getDaysPerWeek());

        // Get user details
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 1. Determine split type (with ML recommendation if available)
        String splitType = determineSplit(request.getDaysPerWeek(), user, request.getGoal());
        log.info("Selected split type: {}", splitType);

        // 2. Create program entity
        WorkoutProgram program = createProgramEntity(request, userId, splitType);

        // 3. Generate sessions based on split type (don't save yet)
        List<WorkoutSession> sessions = generateSessions(program, request, splitType);

        // 4. Generate exercises for each session (before saving anything)
        for (WorkoutSession session : sessions) {
            List<SessionExercise> sessionExercises = generateExercisesForSession(session, request);
            // Add exercises to session (not saving individually)
            for (SessionExercise se : sessionExercises) {
                session.addSessionExercise(se);
            }
        }

        // 5. Set sessions on program and save everything via cascade
        program.setWorkoutSessions(sessions);
        for (WorkoutSession session : sessions) {
            session.setProgram(program);
        }

        // Save program - cascades to sessions and exercises
        program = programRepository.save(program);

        // 6. Convert to DTO
        return convertProgramToDTO(program, splitType);
    }

    /**
     * Get all active workout programs for a user
     */
    @Transactional(readOnly = true)
    public List<WorkoutProgramDTO> getUserPrograms(UUID userId) {
        log.info("Fetching programs for user: {}", userId);

        List<WorkoutProgram> programs = programRepository.findActiveProgramsByUserId(userId);

        return programs.stream()
                .map(program -> convertProgramToDTO(program, determineSplitFromProgram(program)))
                .collect(Collectors.toList());
    }

    /**
     * Get a specific workout program by ID
     */
    @Transactional(readOnly = true)
    public WorkoutProgramDTO getProgramById(UUID programId, UUID userId) {
        log.info("Fetching program {} for user: {}", programId, userId);

        return programRepository.findById(programId)
                .filter(program -> program.getUser().getId().equals(userId))
                .map(program -> convertProgramToDTO(program, determineSplitFromProgram(program)))
                .orElse(null);
    }

    private String determineSplitFromProgram(WorkoutProgram program) {
        // Determine split type based on program sessions
        if (program.getWorkoutSessions() == null || program.getWorkoutSessions().isEmpty()) {
            return "UNKNOWN";
        }

        String firstSessionType = program.getWorkoutSessions().get(0).getSessionType();
        if (firstSessionType != null) {
            if (firstSessionType.contains("FULL_BODY"))
                return "FULL_BODY";
            if (firstSessionType.contains("UPPER") || firstSessionType.contains("LOWER"))
                return "UPPER_LOWER";
            if (firstSessionType.contains("PUSH") || firstSessionType.contains("PULL")
                    || firstSessionType.contains("LEGS"))
                return "PUSH_PULL_LEGS";
        }

        return "CUSTOM";
    }

    /**
     * Determine workout split using ML recommendation if available,
     * otherwise fall back to rule-based logic
     */
    private String determineSplit(int daysPerWeek, User user, String goal) {
        // Try ML-based recommendation first
        try {
            if (mlServiceClient.isMLServiceAvailable() && user.isProfileCompleted()) {
                int age = java.time.Period.between(user.getBirthDate(), java.time.LocalDate.now()).getYears();

                MLServiceClient.WorkoutSplitResponse mlResponse = mlServiceClient.recommendWorkoutSplit(
                        age,
                        user.getGender().toString(),
                        user.getWeight().doubleValue(),
                        user.getHeight().doubleValue(),
                        user.getExperienceLevel().toString(),
                        goal);

                if (mlResponse != null && mlResponse.getConfidence() > 70.0) {
                    log.info("Using ML-recommended split: {} (confidence: {}%)",
                            mlResponse.getRecommendedSplit(), mlResponse.getConfidence());
                    return mlResponse.getRecommendedSplit();
                }
            }
        } catch (Exception e) {
            log.warn("Failed to get ML recommendation, falling back to rule-based: {}", e.getMessage());
        }

        // Fall back to rule-based determination
        log.info("Using rule-based split determination for {} days/week", daysPerWeek);
        return switch (daysPerWeek) {
            case 3 -> "FULL_BODY";
            case 4 -> "UPPER_LOWER";
            case 5, 6 -> "PUSH_PULL_LEGS";
            default -> "FULL_BODY";
        };
    }

    private WorkoutProgram createProgramEntity(ProgramGenerationRequest request, UUID userId, String splitType) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        WorkoutProgram program = new WorkoutProgram();
        program.setUser(user);
        program.setName(generateProgramName(request, splitType));
        program.setDescription(generateProgramDescription(request, splitType));

        WorkoutProgram.Objective objective = mapGoalToObjective(request.getGoal());
        program.setObjective(objective);

        program.setWeeksDuration(12);
        program.setDaysPerWeek(request.getDaysPerWeek());

        ExperienceLevel experienceLevel = mapExperienceToEnum(request.getExperienceLevel());
        program.setExperienceLevel(experienceLevel);

        program.setIsTemplate(false);
        return program;
    }

    private WorkoutProgram.Objective mapGoalToObjective(String goal) {
        return switch (goal.toUpperCase()) {
            case "MUSCLE_GAIN" -> WorkoutProgram.Objective.MUSCLE_GAIN;
            case "WEIGHT_LOSS", "FAT_LOSS" -> WorkoutProgram.Objective.FAT_LOSS;
            case "STRENGTH" -> WorkoutProgram.Objective.STRENGTH;
            case "ENDURANCE" -> WorkoutProgram.Objective.ENDURANCE;
            default -> WorkoutProgram.Objective.GENERAL_FITNESS;
        };
    }

    private ExperienceLevel mapExperienceToEnum(String experience) {
        return switch (experience.toUpperCase()) {
            case "BEGINNER" -> ExperienceLevel.BEGINNER;
            case "INTERMEDIATE" -> ExperienceLevel.INTERMEDIATE;
            case "ADVANCED" -> ExperienceLevel.ADVANCED;
            case "PROFESSIONAL" -> ExperienceLevel.PROFESSIONAL;
            default -> ExperienceLevel.INTERMEDIATE;
        };
    }

    private String generateProgramName(ProgramGenerationRequest request, String splitType) {
        return String.format("%d-Day %s - %s",
                request.getDaysPerWeek(),
                splitType.replace("_", " "),
                request.getGoal().replace("_", " "));
    }

    private String generateProgramDescription(ProgramGenerationRequest request, String splitType) {
        return String.format("Personalized %s program designed for %s level athletes. " +
                "Training %d days per week with focus on %s.",
                splitType.replace("_", " ").toLowerCase(),
                request.getExperienceLevel().toLowerCase(),
                request.getDaysPerWeek(),
                request.getGoal().replace("_", " ").toLowerCase());
    }

    private List<WorkoutSession> generateSessions(WorkoutProgram program, ProgramGenerationRequest request,
            String splitType) {
        return switch (splitType) {
            case "FULL_BODY" -> generateFullBodySessions(program, request);
            case "UPPER_LOWER" -> generateUpperLowerSessions(program, request);
            case "PUSH_PULL_LEGS" -> generatePushPullLegsSessions(program, request);
            default -> new ArrayList<>();
        };
    }

    private List<WorkoutSession> generateFullBodySessions(WorkoutProgram program, ProgramGenerationRequest request) {
        List<WorkoutSession> sessions = new ArrayList<>();
        String[] sessionNames = { "Full Body A", "Full Body B", "Full Body C" };
        String[] focuses = {
                "Compound Movements",
                "Isolation & Accessories",
                "Strength & Power"
        };

        for (int i = 0; i < request.getDaysPerWeek(); i++) {
            WorkoutSession session = new WorkoutSession();
            session.setProgram(program);
            session.setDayOfWeek(i + 1);
            session.setSessionType("FULL_BODY");
            session.setName(sessionNames[i % 3]);
            session.setDescription(focuses[i % 3]);
            session.setEstimatedDurationMinutes(request.getSessionDuration());
            sessions.add(session);
        }

        return sessions;
    }

    private List<WorkoutSession> generateUpperLowerSessions(WorkoutProgram program, ProgramGenerationRequest request) {
        List<WorkoutSession> sessions = new ArrayList<>();
        String[] sessionTypes = { "UPPER", "LOWER", "UPPER", "LOWER" };
        String[] sessionNames = { "Upper Body A", "Lower Body A", "Upper Body B", "Lower Body B" };
        String[] focuses = {
                "Chest, Back, Shoulders",
                "Quads, Hamstrings, Glutes",
                "Arms, Upper Back",
                "Legs, Calves, Core"
        };

        for (int i = 0; i < request.getDaysPerWeek(); i++) {
            WorkoutSession session = new WorkoutSession();
            session.setProgram(program);
            session.setDayOfWeek(i + 1);
            session.setSessionType(sessionTypes[i % 4]);
            session.setName(sessionNames[i % 4]);
            session.setDescription(focuses[i % 4]);
            session.setEstimatedDurationMinutes(request.getSessionDuration());
            sessions.add(session);
        }

        return sessions;
    }

    private List<WorkoutSession> generatePushPullLegsSessions(WorkoutProgram program,
            ProgramGenerationRequest request) {
        List<WorkoutSession> sessions = new ArrayList<>();
        String[] sessionTypes = { "PUSH", "PULL", "LEGS", "PUSH", "PULL", "LEGS" };
        String[] sessionNames = { "Push Day", "Pull Day", "Leg Day", "Push Day", "Pull Day", "Leg Day" };
        String[] focuses = {
                "Chest, Shoulders, Triceps",
                "Back, Biceps",
                "Quads, Hamstrings, Glutes, Calves",
                "Chest, Shoulders, Triceps",
                "Back, Biceps, Rear Delts",
                "Legs, Calves, Core"
        };

        for (int i = 0; i < request.getDaysPerWeek(); i++) {
            WorkoutSession session = new WorkoutSession();
            session.setProgram(program);
            session.setDayOfWeek(i + 1);
            session.setSessionType(sessionTypes[i]);
            session.setName(sessionNames[i]);
            session.setDescription(focuses[i]);
            session.setEstimatedDurationMinutes(request.getSessionDuration());
            sessions.add(session);
        }

        return sessions;
    }

    private List<SessionExercise> generateExercisesForSession(WorkoutSession session,
            ProgramGenerationRequest request) {
        List<SessionExercise> sessionExercises = new ArrayList<>();

        List<String> targetMuscles = extractMuscleGroups(session.getDescription());

        List<Exercise> availableExercises = getFilteredExercises(
                targetMuscles,
                request.getAvailableEquipment(),
                request.getExperienceLevel());

        if (availableExercises.isEmpty()) {
            log.warn("No exercises found for session: {}. Using fallback exercises.", session.getName());
            availableExercises = exerciseRepository.findAllActiveExercises();
        }

        int exerciseCount = determineExerciseCount(request.getSessionDuration());
        List<Exercise> selectedExercises = selectExercises(availableExercises, exerciseCount);

        for (int i = 0; i < selectedExercises.size(); i++) {
            SessionExercise sessionExercise = new SessionExercise();
            sessionExercise.setSession(session);
            sessionExercise.setExercise(selectedExercises.get(i));
            sessionExercise.setOrderIndex(i + 1);

            VolumeParameters volume = calculateVolume(request.getGoal(), request.getExperienceLevel());
            sessionExercise.setSets(volume.sets);
            sessionExercise.setRepsMin(volume.repsMin);
            sessionExercise.setRepsMax(volume.repsMax);
            sessionExercise.setRestSeconds(volume.restSeconds);

            sessionExercises.add(sessionExercise);
        }

        return sessionExercises;
    }

    private List<String> extractMuscleGroups(String description) {
        if (description == null)
            return new ArrayList<>();
        return Arrays.stream(description.split(","))
                .map(String::trim)
                .collect(Collectors.toList());
    }

    private List<Exercise> getFilteredExercises(List<String> targetMuscles, List<String> availableEquipment,
            String experienceLevel) {
        List<Exercise> exercises = exerciseRepository.findAllActiveExercises();

        Exercise.DifficultyLevel targetDifficulty = mapExperienceToDifficulty(experienceLevel);
        exercises = exercises.stream()
                .filter(ex -> ex.getDifficultyLevel() == targetDifficulty ||
                        (targetDifficulty == Exercise.DifficultyLevel.INTERMEDIATE &&
                                (ex.getDifficultyLevel() == Exercise.DifficultyLevel.BEGINNER ||
                                        ex.getDifficultyLevel() == Exercise.DifficultyLevel.INTERMEDIATE))
                        ||
                        (targetDifficulty == Exercise.DifficultyLevel.ADVANCED &&
                                ex.getDifficultyLevel() != Exercise.DifficultyLevel.BEGINNER))
                .collect(Collectors.toList());

        if (targetMuscles != null && !targetMuscles.isEmpty()) {
            exercises = exercises.stream()
                    .filter(ex -> ex.getMuscleGroupNames().stream()
                            .anyMatch(mg -> targetMuscles.stream()
                                    .anyMatch(target -> mg.toLowerCase().contains(target.toLowerCase()))))
                    .collect(Collectors.toList());
        }

        if (availableEquipment != null && !availableEquipment.isEmpty()) {
            exercises = exercises.stream()
                    .filter(ex -> ex.getEquipmentNames().stream()
                            .anyMatch(eq -> availableEquipment.contains(eq) ||
                                    eq.equalsIgnoreCase("Bodyweight") ||
                                    eq.equalsIgnoreCase("None")))
                    .collect(Collectors.toList());
        }

        return exercises;
    }

    private Exercise.DifficultyLevel mapExperienceToDifficulty(String experience) {
        return switch (experience.toUpperCase()) {
            case "BEGINNER" -> Exercise.DifficultyLevel.BEGINNER;
            case "INTERMEDIATE" -> Exercise.DifficultyLevel.INTERMEDIATE;
            case "ADVANCED", "PROFESSIONAL" -> Exercise.DifficultyLevel.ADVANCED;
            default -> Exercise.DifficultyLevel.INTERMEDIATE;
        };
    }

    private int determineExerciseCount(Integer sessionDuration) {
        if (sessionDuration == null)
            return 5;
        if (sessionDuration <= 45)
            return 4;
        if (sessionDuration <= 60)
            return 5;
        return 6;
    }

    private List<Exercise> selectExercises(List<Exercise> available, int count) {
        if (available.size() <= count) {
            return new ArrayList<>(available);
        }

        List<Exercise> compound = available.stream()
                .filter(ex -> isCompoundMovement(ex.getName()))
                .collect(Collectors.toList());

        List<Exercise> isolation = available.stream()
                .filter(ex -> !isCompoundMovement(ex.getName()))
                .collect(Collectors.toList());

        Collections.shuffle(compound);
        Collections.shuffle(isolation);

        List<Exercise> selected = new ArrayList<>();

        int compoundCount = Math.min(3, Math.min(compound.size(), count - 2));
        selected.addAll(compound.subList(0, compoundCount));

        int isolationCount = count - compoundCount;
        if (isolation.size() >= isolationCount) {
            selected.addAll(isolation.subList(0, isolationCount));
        } else {
            selected.addAll(isolation);
        }

        return selected;
    }

    private boolean isCompoundMovement(String exerciseName) {
        String name = exerciseName.toLowerCase();
        return name.contains("squat") || name.contains("deadlift") ||
                name.contains("press") && (name.contains("bench") || name.contains("shoulder")) ||
                name.contains("row") || name.contains("pull-up") ||
                name.contains("chin-up") || name.contains("lunge");
    }

    private VolumeParameters calculateVolume(String goal, String experienceLevel) {
        VolumeParameters volume = new VolumeParameters();

        switch (goal.toUpperCase()) {
            case "MUSCLE_GAIN":
                volume.sets = experienceLevel.equals("BEGINNER") ? 3 : 4;
                volume.repsMin = 8;
                volume.repsMax = 12;
                volume.restSeconds = 90;
                break;
            case "STRENGTH":
                volume.sets = experienceLevel.equals("BEGINNER") ? 4 : 5;
                volume.repsMin = 4;
                volume.repsMax = 6;
                volume.restSeconds = 180;
                break;
            case "ENDURANCE":
                volume.sets = 3;
                volume.repsMin = 15;
                volume.repsMax = 20;
                volume.restSeconds = 60;
                break;
            case "WEIGHT_LOSS":
                volume.sets = 3;
                volume.repsMin = 12;
                volume.repsMax = 15;
                volume.restSeconds = 60;
                break;
            default:
                volume.sets = 3;
                volume.repsMin = 8;
                volume.repsMax = 12;
                volume.restSeconds = 90;
        }

        return volume;
    }

    private WorkoutProgramDTO convertProgramToDTO(WorkoutProgram program, String splitType) {
        List<WorkoutSessionDTO> sessionDTOs = program.getWorkoutSessions().stream()
                .map(this::convertSessionToDTO)
                .collect(Collectors.toList());

        return WorkoutProgramDTO.builder()
                .id(program.getId())
                .name(program.getName())
                .description(program.getDescription())
                .goal(program.getObjective() != null ? program.getObjective().toString() : null)
                .durationWeeks(program.getWeeksDuration())
                .daysPerWeek(program.getDaysPerWeek())
                .splitType(splitType)
                .difficultyLevel(program.getExperienceLevel() != null ? program.getExperienceLevel().toString() : null)
                .sessions(sessionDTOs)
                .createdAt(program.getCreatedAt())
                .updatedAt(program.getUpdatedAt())
                .build();
    }

    private WorkoutSessionDTO convertSessionToDTO(WorkoutSession session) {
        List<SessionExerciseDTO> exerciseDTOs = session.getSessionExercises().stream()
                .map(this::convertSessionExerciseToDTO)
                .collect(Collectors.toList());

        return WorkoutSessionDTO.builder()
                .id(session.getId())
                .dayOfWeek(session.getDayOfWeek())
                .name(session.getName())
                .focus(session.getDescription())
                .estimatedDurationMinutes(session.getEstimatedDurationMinutes())
                .exercises(exerciseDTOs)
                .createdAt(session.getCreatedAt())
                .build();
    }

    private SessionExerciseDTO convertSessionExerciseToDTO(SessionExercise sessionExercise) {
        ExerciseDTO exerciseDTO = convertExerciseToDTO(sessionExercise.getExercise());

        return SessionExerciseDTO.builder()
                .id(sessionExercise.getId())
                .exercise(exerciseDTO)
                .orderIndex(sessionExercise.getOrderIndex())
                .sets(sessionExercise.getSets())
                .repsMin(sessionExercise.getRepsMin())
                .repsMax(sessionExercise.getRepsMax())
                .restSeconds(sessionExercise.getRestSeconds())
                .notes(sessionExercise.getNotes())
                .build();
    }

    private ExerciseDTO convertExerciseToDTO(Exercise exercise) {
        return ExerciseDTO.builder()
                .id(exercise.getId())
                .name(exercise.getName())
                .description(exercise.getDescription())
                .difficultyLevel(exercise.getDifficultyLevel())
                .instructions(exercise.getInstructions())
                .imageUrl(exercise.getImageUrl())
                .imageUrl2(exercise.getImageUrl2())
                .videoUrl(exercise.getVideoUrl())
                .muscleGroups(exercise.getMuscleGroupNames())
                .equipment(exercise.getEquipmentNames())
                .build();
    }

    private static class VolumeParameters {
        int sets;
        int repsMin;
        int repsMax;
        int restSeconds;
    }

    // Manual Program Creation
    @Transactional
    public WorkoutProgramDTO createManualProgram(ManualProgramRequest request, UUID userId) {
        log.info("Creating manual program for user: {}, name: {}", userId, request.getName());

        // Create program entity
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        WorkoutProgram program = new WorkoutProgram();
        program.setUser(user);
        program.setName(request.getName());
        program.setDescription(request.getDescription());
        program.setObjective(mapGoalToObjective(request.getGoal()));
        program.setWeeksDuration(request.getDurationWeeks());
        program.setDaysPerWeek(request.getSessions().size());
        program.setExperienceLevel(mapExperienceToEnum(request.getDifficultyLevel()));
        program.setIsTemplate(false);

        program = programRepository.save(program);

        // Create sessions
        List<WorkoutSession> sessions = new ArrayList<>();
        for (ManualProgramRequest.ManualSessionRequest sessionRequest : request.getSessions()) {
            WorkoutSession session = new WorkoutSession();
            session.setProgram(program);
            session.setDayOfWeek(sessionRequest.getDayOfWeek());
            session.setName(sessionRequest.getName());
            session.setSessionType(sessionRequest.getSessionType());
            session.setDescription(sessionRequest.getDescription());
            session.setEstimatedDurationMinutes(sessionRequest.getEstimatedDurationMinutes());

            session = sessionRepository.save(session);

            // Create session exercises
            List<SessionExercise> sessionExercises = new ArrayList<>();
            for (ManualProgramRequest.ManualExerciseRequest exerciseRequest : sessionRequest.getExercises()) {
                Exercise exercise = exerciseRepository.findById(UUID.fromString(exerciseRequest.getExerciseId()))
                        .orElseThrow(
                                () -> new RuntimeException("Exercise not found: " + exerciseRequest.getExerciseId()));

                SessionExercise sessionExercise = new SessionExercise();
                sessionExercise.setSession(session);
                sessionExercise.setExercise(exercise);
                sessionExercise.setOrderIndex(exerciseRequest.getOrderIndex());
                sessionExercise.setSets(exerciseRequest.getSets());
                sessionExercise.setRepsMin(exerciseRequest.getRepsMin());
                sessionExercise.setRepsMax(exerciseRequest.getRepsMax());
                sessionExercise.setRestSeconds(exerciseRequest.getRestSeconds());
                sessionExercise.setNotes(exerciseRequest.getNotes());

                sessionExercises.add(sessionExercise);
            }

            sessionExercises = (List<SessionExercise>) sessionExerciseRepository.saveAll(sessionExercises);
            session.setSessionExercises(sessionExercises);
            sessions.add(session);
        }

        program.setWorkoutSessions(sessions);

        log.info("Manual program created successfully with ID: {}", program.getId());
        return convertProgramToDTO(program, "MANUAL");
    }

    // Update Program
    @Transactional
    public WorkoutProgramDTO updateProgram(UUID programId, ManualProgramRequest request, UUID userId) {
        log.info("Updating program: {} for user: {}", programId, userId);

        WorkoutProgram program = programRepository.findById(programId)
                .orElseThrow(() -> new RuntimeException("Program not found: " + programId));

        // Verify ownership
        if (!program.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: User does not own this program");
        }

        // Update program details
        program.setName(request.getName());
        program.setDescription(request.getDescription());
        program.setObjective(mapGoalToObjective(request.getGoal()));
        program.setWeeksDuration(request.getDurationWeeks());
        program.setDaysPerWeek(request.getSessions().size());
        program.setExperienceLevel(mapExperienceToEnum(request.getDifficultyLevel()));

        // Delete existing sessions and exercises
        for (WorkoutSession session : program.getWorkoutSessions()) {
            sessionExerciseRepository.deleteAll(session.getSessionExercises());
        }
        sessionRepository.deleteAll(program.getWorkoutSessions());

        // Create new sessions
        List<WorkoutSession> sessions = new ArrayList<>();
        for (ManualProgramRequest.ManualSessionRequest sessionRequest : request.getSessions()) {
            WorkoutSession session = new WorkoutSession();
            session.setProgram(program);
            session.setDayOfWeek(sessionRequest.getDayOfWeek());
            session.setName(sessionRequest.getName());
            session.setSessionType(sessionRequest.getSessionType());
            session.setDescription(sessionRequest.getDescription());
            session.setEstimatedDurationMinutes(sessionRequest.getEstimatedDurationMinutes());

            session = sessionRepository.save(session);

            // Create session exercises
            List<SessionExercise> sessionExercises = new ArrayList<>();
            for (ManualProgramRequest.ManualExerciseRequest exerciseRequest : sessionRequest.getExercises()) {
                Exercise exercise = exerciseRepository.findById(UUID.fromString(exerciseRequest.getExerciseId()))
                        .orElseThrow(
                                () -> new RuntimeException("Exercise not found: " + exerciseRequest.getExerciseId()));

                SessionExercise sessionExercise = new SessionExercise();
                sessionExercise.setSession(session);
                sessionExercise.setExercise(exercise);
                sessionExercise.setOrderIndex(exerciseRequest.getOrderIndex());
                sessionExercise.setSets(exerciseRequest.getSets());
                sessionExercise.setRepsMin(exerciseRequest.getRepsMin());
                sessionExercise.setRepsMax(exerciseRequest.getRepsMax());
                sessionExercise.setRestSeconds(exerciseRequest.getRestSeconds());
                sessionExercise.setNotes(exerciseRequest.getNotes());

                sessionExercises.add(sessionExercise);
            }

            sessionExercises = (List<SessionExercise>) sessionExerciseRepository.saveAll(sessionExercises);
            session.setSessionExercises(sessionExercises);
            sessions.add(session);
        }

        program.setWorkoutSessions(sessions);
        program = programRepository.save(program);

        log.info("Program updated successfully: {}", programId);
        return convertProgramToDTO(program, "MANUAL");
    }
}
