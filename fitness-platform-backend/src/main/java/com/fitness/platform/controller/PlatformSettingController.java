package com.fitness.platform.controller;

import com.fitness.platform.entity.User;
import com.fitness.platform.service.PlatformSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class PlatformSettingController {

    private final PlatformSettingService settingService;

    /**
     * Get public settings (for checking maintenance mode, etc.)
     * Accessible without authentication
     */
    @GetMapping("/public")
    public ResponseEntity<Map<String, Object>> getPublicSettings() {
        Map<String, Object> publicSettings = Map.of(
                "maintenanceMode", settingService.isMaintenanceMode(),
                "chatbotEnabled", settingService.isChatbotEnabled());
        return ResponseEntity.ok(publicSettings);
    }

    /**
     * Get all settings (ADMIN only)
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getAllSettings() {
        return ResponseEntity.ok(settingService.getAllSettings());
    }

    /**
     * Update a single setting (ADMIN only)
     */
    @PutMapping("/{key}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> updateSetting(
            @PathVariable String key,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {

        String value = body.get("value");
        if (value == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Value is required"));
        }

        try {
            settingService.updateSetting(key, value, currentUser.getId());
            return ResponseEntity.ok(Map.of("message", "Setting updated successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Bulk update settings (ADMIN only)
     */
    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> updateSettings(
            @RequestBody Map<String, String> settings,
            @AuthenticationPrincipal User currentUser) {

        for (Map.Entry<String, String> entry : settings.entrySet()) {
            try {
                settingService.updateSetting(entry.getKey(), entry.getValue(), currentUser.getId());
            } catch (RuntimeException e) {
                // Skip invalid settings
            }
        }
        return ResponseEntity.ok(Map.of("message", "Settings updated successfully"));
    }
}
