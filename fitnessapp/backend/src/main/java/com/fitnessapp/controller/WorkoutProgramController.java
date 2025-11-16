package com.fitnessapp.controller;

import com.fitnessapp.dto.ProgramGenerationRequest;
import com.fitnessapp.dto.WorkoutProgramDTO;
import com.fitnessapp.entity.User;
import com.fitnessapp.entity.WorkoutProgram;
import com.fitnessapp.mapper.WorkoutProgramMapper;
import com.fitnessapp.service.ProgramGeneratorService;
import com.fitnessapp.service.WorkoutProgramService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/programs")
@CrossOrigin(origins = "*")
public class WorkoutProgramController {

    private final ProgramGeneratorService programGeneratorService;
    private final WorkoutProgramService workoutProgramService;
    private final WorkoutProgramMapper workoutProgramMapper;

    @Autowired
    public WorkoutProgramController(
            ProgramGeneratorService programGeneratorService,
            WorkoutProgramService workoutProgramService,
            WorkoutProgramMapper workoutProgramMapper) {
        this.programGeneratorService = programGeneratorService;
        this.workoutProgramService = workoutProgramService;
        this.workoutProgramMapper = workoutProgramMapper;
    }

    @PostMapping("/generate")
    public ResponseEntity<WorkoutProgramDTO> generateProgram(
            @Valid @RequestBody ProgramGenerationRequest request) {

        // Get current authenticated user
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) authentication.getPrincipal();

        WorkoutProgram program = programGeneratorService.generateProgram(user.getId(), request);
        WorkoutProgramDTO programDTO = workoutProgramMapper.toDTO(program);

        return ResponseEntity.status(HttpStatus.CREATED).body(programDTO);
    }

    @GetMapping("/my-programs")
    public ResponseEntity<List<WorkoutProgramDTO>> getMyPrograms() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) authentication.getPrincipal();

        List<WorkoutProgramDTO> programs = workoutProgramService.getUserPrograms(user.getId());
        return ResponseEntity.ok(programs);
    }

    @GetMapping("/my-programs/active")
    public ResponseEntity<List<WorkoutProgramDTO>> getMyActivePrograms() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) authentication.getPrincipal();

        List<WorkoutProgramDTO> programs = workoutProgramService.getUserActivePrograms(user.getId());
        return ResponseEntity.ok(programs);
    }

    @GetMapping("/{programId}")
    public ResponseEntity<WorkoutProgramDTO> getProgramById(@PathVariable UUID programId) {
        WorkoutProgramDTO program = workoutProgramService.getProgramById(programId);
        return ResponseEntity.ok(program);
    }

    @GetMapping("/templates")
    public ResponseEntity<List<WorkoutProgramDTO>> getTemplatePrograms() {
        List<WorkoutProgramDTO> programs = workoutProgramService.getTemplatePrograms();
        return ResponseEntity.ok(programs);
    }

    @DeleteMapping("/{programId}")
    public ResponseEntity<Void> deleteProgram(@PathVariable UUID programId) {
        workoutProgramService.deleteProgram(programId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{programId}/deactivate")
    public ResponseEntity<WorkoutProgramDTO> deactivateProgram(@PathVariable UUID programId) {
        WorkoutProgramDTO program = workoutProgramService.deactivateProgram(programId);
        return ResponseEntity.ok(program);
    }
}
