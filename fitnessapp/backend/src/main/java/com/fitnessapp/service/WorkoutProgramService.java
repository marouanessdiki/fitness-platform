package com.fitnessapp.service;

import com.fitnessapp.dto.WorkoutProgramDTO;
import com.fitnessapp.entity.WorkoutProgram;
import com.fitnessapp.mapper.WorkoutProgramMapper;
import com.fitnessapp.repository.WorkoutProgramRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class WorkoutProgramService {

    private final WorkoutProgramRepository workoutProgramRepository;
    private final WorkoutProgramMapper workoutProgramMapper;

    @Autowired
    public WorkoutProgramService(
            WorkoutProgramRepository workoutProgramRepository,
            WorkoutProgramMapper workoutProgramMapper) {
        this.workoutProgramRepository = workoutProgramRepository;
        this.workoutProgramMapper = workoutProgramMapper;
    }

    public List<WorkoutProgramDTO> getUserPrograms(UUID userId) {
        return workoutProgramRepository.findByUser_Id(userId)
            .stream()
            .map(workoutProgramMapper::toDTO)
            .collect(Collectors.toList());
    }

    public List<WorkoutProgramDTO> getUserActivePrograms(UUID userId) {
        return workoutProgramRepository.findByUser_IdAndIsActiveTrue(userId)
            .stream()
            .map(workoutProgramMapper::toDTO)
            .collect(Collectors.toList());
    }

    public WorkoutProgramDTO getProgramById(UUID programId) {
        WorkoutProgram program = workoutProgramRepository.findById(programId)
            .orElseThrow(() -> new EntityNotFoundException("Program not found with id: " + programId));

        return workoutProgramMapper.toDTO(program);
    }

    public List<WorkoutProgramDTO> getTemplatePrograms() {
        return workoutProgramRepository.findByIsTemplateTrue()
            .stream()
            .map(workoutProgramMapper::toDTO)
            .collect(Collectors.toList());
    }

    public void deleteProgram(UUID programId) {
        WorkoutProgram program = workoutProgramRepository.findById(programId)
            .orElseThrow(() -> new EntityNotFoundException("Program not found with id: " + programId));

        workoutProgramRepository.delete(program);
    }

    public WorkoutProgramDTO deactivateProgram(UUID programId) {
        WorkoutProgram program = workoutProgramRepository.findById(programId)
            .orElseThrow(() -> new EntityNotFoundException("Program not found with id: " + programId));

        program.setIsActive(false);
        workoutProgramRepository.save(program);

        return workoutProgramMapper.toDTO(program);
    }
}
