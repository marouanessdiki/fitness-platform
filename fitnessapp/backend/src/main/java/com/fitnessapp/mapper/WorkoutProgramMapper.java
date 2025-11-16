package com.fitnessapp.mapper;

import com.fitnessapp.dto.SessionExerciseDTO;
import com.fitnessapp.dto.WorkoutProgramDTO;
import com.fitnessapp.dto.WorkoutSessionDTO;
import com.fitnessapp.entity.SessionExercise;
import com.fitnessapp.entity.WorkoutProgram;
import com.fitnessapp.entity.WorkoutSession;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class WorkoutProgramMapper {

    public WorkoutProgramDTO toDTO(WorkoutProgram program) {
        if (program == null) {
            return null;
        }

        WorkoutProgramDTO dto = new WorkoutProgramDTO();
        dto.setId(program.getId());
        dto.setUserId(program.getUser() != null ? program.getUser().getId() : null);
        dto.setName(program.getName());
        dto.setDescription(program.getDescription());
        dto.setObjective(program.getObjective());
        dto.setExperienceLevel(program.getExperienceLevel());
        dto.setWeeksDuration(program.getWeeksDuration());
        dto.setDaysPerWeek(program.getDaysPerWeek());
        dto.setIsActive(program.getIsActive());
        dto.setIsTemplate(program.getIsTemplate());
        dto.setCreatedAt(program.getCreatedAt());
        dto.setUpdatedAt(program.getUpdatedAt());

        if (program.getWorkoutSessions() != null) {
            dto.setWorkoutSessions(
                program.getSortedSessions().stream()
                    .map(this::sessionToDTO)
                    .collect(Collectors.toList())
            );
        }

        return dto;
    }

    private WorkoutSessionDTO sessionToDTO(WorkoutSession session) {
        if (session == null) {
            return null;
        }

        WorkoutSessionDTO dto = new WorkoutSessionDTO();
        dto.setId(session.getId());
        dto.setName(session.getName());
        dto.setDayOfWeek(session.getDayOfWeek());
        dto.setSessionType(session.getSessionType());

        if (session.getSessionExercises() != null) {
            dto.setExercises(
                session.getSortedExercises().stream()
                    .map(this::sessionExerciseToDTO)
                    .collect(Collectors.toList())
            );
        }

        return dto;
    }

    private SessionExerciseDTO sessionExerciseToDTO(SessionExercise sessionExercise) {
        if (sessionExercise == null) {
            return null;
        }

        SessionExerciseDTO dto = new SessionExerciseDTO();
        dto.setId(sessionExercise.getId());
        dto.setExerciseId(sessionExercise.getExercise() != null ?
            sessionExercise.getExercise().getId() : null);
        dto.setExerciseName(sessionExercise.getExercise() != null ?
            sessionExercise.getExercise().getName() : null);
        dto.setOrderIndex(sessionExercise.getOrderIndex());
        dto.setSets(sessionExercise.getSets());
        dto.setReps(sessionExercise.getReps());
        dto.setRestSeconds(sessionExercise.getRestSeconds());
        dto.setNotes(sessionExercise.getNotes());

        return dto;
    }
}
