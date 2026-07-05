package com.fitness.platform.service;

import com.fitness.platform.entity.PlatformSetting;
import com.fitness.platform.repository.PlatformSettingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.PostConstruct;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PlatformSettingService {

    private final PlatformSettingRepository settingRepository;

    // Setting keys
    public static final String MAINTENANCE_MODE = "maintenance_mode";
    public static final String CHATBOT_ENABLED = "chatbot_enabled";

    @PostConstruct
    public void initializeDefaultSettings() {
        createIfNotExists(MAINTENANCE_MODE, "false", "Enable maintenance mode to block user access");
        createIfNotExists(CHATBOT_ENABLED, "true", "Enable or disable the nutrition AI chatbot");
    }

    private void createIfNotExists(String key, String defaultValue, String description) {
        if (!settingRepository.existsBySettingKey(key)) {
            PlatformSetting setting = PlatformSetting.builder()
                    .settingKey(key)
                    .settingValue(defaultValue)
                    .description(description)
                    .build();
            settingRepository.save(setting);
            log.info("Created default setting: {} = {}", key, defaultValue);
        }
    }

    public String getSetting(String key) {
        return settingRepository.findBySettingKey(key)
                .map(PlatformSetting::getSettingValue)
                .orElse(null);
    }

    public boolean getBooleanSetting(String key, boolean defaultValue) {
        String value = getSetting(key);
        if (value == null)
            return defaultValue;
        return "true".equalsIgnoreCase(value);
    }

    public Map<String, Object> getAllSettings() {
        List<PlatformSetting> settings = settingRepository.findAll();
        Map<String, Object> result = new HashMap<>();
        for (PlatformSetting setting : settings) {
            result.put(setting.getSettingKey(), Map.of(
                    "value", setting.getSettingValue(),
                    "description", setting.getDescription() != null ? setting.getDescription() : "",
                    "updatedAt", setting.getUpdatedAt() != null ? setting.getUpdatedAt().toString() : null));
        }
        return result;
    }

    @Transactional
    public void updateSetting(String key, String value, UUID userId) {
        PlatformSetting setting = settingRepository.findBySettingKey(key)
                .orElseThrow(() -> new RuntimeException("Setting not found: " + key));
        setting.setSettingValue(value);
        setting.setUpdatedBy(userId);
        settingRepository.save(setting);
        log.info("Setting {} updated to {} by user {}", key, value, userId);
    }

    // Convenience methods
    public boolean isMaintenanceMode() {
        return getBooleanSetting(MAINTENANCE_MODE, false);
    }

    public boolean isChatbotEnabled() {
        return getBooleanSetting(CHATBOT_ENABLED, true);
    }
}
