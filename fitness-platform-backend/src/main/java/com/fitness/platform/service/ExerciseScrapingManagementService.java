package com.fitness.platform.service;

import com.fitness.platform.dto.ExerciseScrapingLogDTO;
import com.fitness.platform.dto.ExerciseScrapingSourceDTO;
import com.fitness.platform.dto.ExerciseScrapingSourceRequest;
import com.fitness.platform.entity.ExerciseScrapingLog;
import com.fitness.platform.entity.ExerciseScrapingSource;
import com.fitness.platform.repository.ExerciseScrapingLogRepository;
import com.fitness.platform.repository.ExerciseScrapingSourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExerciseScrapingManagementService {

    private final ExerciseScrapingSourceRepository sourceRepository;
    private final ExerciseScrapingLogRepository logRepository;

    // ========== SOURCE MANAGEMENT ==========

    public List<ExerciseScrapingSourceDTO> getAllSources() {
        return sourceRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<ExerciseScrapingSourceDTO> getActiveSources() {
        return sourceRepository.findByIsActiveTrue().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ExerciseScrapingSourceDTO getSourceById(UUID id) {
        ExerciseScrapingSource source = sourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise scraping source not found: " + id));
        return toDTO(source);
    }

    @Transactional
    public ExerciseScrapingSourceDTO createSource(ExerciseScrapingSourceRequest request) {
        if (sourceRepository.existsByName(request.getName())) {
            throw new RuntimeException("Exercise scraping source with this name already exists");
        }

        ExerciseScrapingSource source = new ExerciseScrapingSource();
        mapRequestToEntity(request, source);

        source = sourceRepository.save(source);
        return toDTO(source);
    }

    @Transactional
    public ExerciseScrapingSourceDTO updateSource(UUID id, ExerciseScrapingSourceRequest request) {
        ExerciseScrapingSource source = sourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise scraping source not found: " + id));

        mapRequestToEntity(request, source);
        source = sourceRepository.save(source);
        return toDTO(source);
    }

    @Transactional
    public void deleteSource(UUID id) {
        if (!sourceRepository.existsById(id)) {
            throw new RuntimeException("Exercise scraping source not found: " + id);
        }
        sourceRepository.deleteById(id);
    }

    @Transactional
    public ExerciseScrapingSourceDTO toggleSourceActive(UUID id) {
        ExerciseScrapingSource source = sourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exercise scraping source not found: " + id));

        source.setActive(!source.isActive());
        source = sourceRepository.save(source);
        return toDTO(source);
    }

    // ========== LOG MANAGEMENT ==========

    public Page<ExerciseScrapingLogDTO> getScrapingLogs(int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        return logRepository.findAllByOrderByCreatedAtDesc(pageRequest)
                .map(this::toLogDTO);
    }

    public List<ExerciseScrapingLogDTO> getRecentLogs() {
        return logRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .map(this::toLogDTO)
                .collect(Collectors.toList());
    }

    public List<ExerciseScrapingLogDTO> getLogsForSource(UUID sourceId) {
        ExerciseScrapingSource source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("Exercise scraping source not found: " + sourceId));

        return logRepository.findBySourceOrderByCreatedAtDesc(source).stream()
                .map(this::toLogDTO)
                .collect(Collectors.toList());
    }

    // ========== HELPERS ==========

    private ExerciseScrapingSourceDTO toDTO(ExerciseScrapingSource source) {
        return ExerciseScrapingSourceDTO.builder()
                .id(source.getId())
                .name(source.getName())
                .baseUrl(source.getBaseUrl())
                .description(source.getDescription())
                .isActive(source.isActive())
                .sourceType(source.getSourceType())
                .exerciseListSelector(source.getExerciseListSelector())
                .exerciseNameSelector(source.getExerciseNameSelector())
                .exerciseDescriptionSelector(source.getExerciseDescriptionSelector())
                .exerciseInstructionsSelector(source.getExerciseInstructionsSelector())
                .exerciseImageSelector(source.getExerciseImageSelector())
                .exerciseVideoSelector(source.getExerciseVideoSelector())
                .muscleGroupSelector(source.getMuscleGroupSelector())
                .equipmentSelector(source.getEquipmentSelector())
                .difficultySelector(source.getDifficultySelector())
                .crawlDelaySeconds(source.getCrawlDelaySeconds())
                .maxExercisesPerScrape(source.getMaxExercisesPerScrape())
                .jsonNameField(source.getJsonNameField())
                .jsonDescriptionField(source.getJsonDescriptionField())
                .jsonInstructionsField(source.getJsonInstructionsField())
                .jsonImageField(source.getJsonImageField())
                .jsonVideoField(source.getJsonVideoField())
                .jsonMuscleGroupsField(source.getJsonMuscleGroupsField())
                .jsonEquipmentField(source.getJsonEquipmentField())
                .jsonDifficultyField(source.getJsonDifficultyField())
                .createdAt(source.getCreatedAt())
                .updatedAt(source.getUpdatedAt())
                .lastScrapedAt(source.getLastScrapedAt())
                .build();
    }

    private ExerciseScrapingLogDTO toLogDTO(ExerciseScrapingLog log) {
        return ExerciseScrapingLogDTO.builder()
                .id(log.getId())
                .sourceId(log.getSource().getId())
                .sourceName(log.getSource().getName())
                .status(log.getStatus())
                .exercisesFound(log.getExercisesFound())
                .exercisesSaved(log.getExercisesSaved())
                .exercisesSkipped(log.getExercisesSkipped())
                .errorMessage(log.getErrorMessage())
                .executionTimeSeconds(log.getExecutionTimeSeconds())
                .createdAt(log.getCreatedAt())
                .build();
    }

    private void mapRequestToEntity(ExerciseScrapingSourceRequest request, ExerciseScrapingSource source) {
        source.setName(request.getName());
        source.setBaseUrl(request.getBaseUrl());
        source.setDescription(request.getDescription());
        source.setActive(request.isActive());
        source.setSourceType(request.getSourceType());
        source.setExerciseListSelector(request.getExerciseListSelector());
        source.setExerciseNameSelector(request.getExerciseNameSelector());
        source.setExerciseDescriptionSelector(request.getExerciseDescriptionSelector());
        source.setExerciseInstructionsSelector(request.getExerciseInstructionsSelector());
        source.setExerciseImageSelector(request.getExerciseImageSelector());
        source.setExerciseVideoSelector(request.getExerciseVideoSelector());
        source.setMuscleGroupSelector(request.getMuscleGroupSelector());
        source.setEquipmentSelector(request.getEquipmentSelector());
        source.setDifficultySelector(request.getDifficultySelector());
        source.setCrawlDelaySeconds(request.getCrawlDelaySeconds());
        source.setMaxExercisesPerScrape(request.getMaxExercisesPerScrape());
        source.setJsonNameField(request.getJsonNameField());
        source.setJsonDescriptionField(request.getJsonDescriptionField());
        source.setJsonInstructionsField(request.getJsonInstructionsField());
        source.setJsonImageField(request.getJsonImageField());
        source.setJsonVideoField(request.getJsonVideoField());
        source.setJsonMuscleGroupsField(request.getJsonMuscleGroupsField());
        source.setJsonEquipmentField(request.getJsonEquipmentField());
        source.setJsonDifficultyField(request.getJsonDifficultyField());
    }
}
