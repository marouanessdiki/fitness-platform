package com.fitness.platform.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Legacy exercise scraping admin controller has been removed from the public API.
 * Exercises are now imported automatically from JSON sources and exposed
 * via the standard exercise endpoints for the user interface.
 *
 * This class is intentionally left empty to avoid breaking bean scans
 * while the underlying JSON import infrastructure remains in place.
 */
@RestController
@RequestMapping("/api/admin/exercise-scraping")
public class ExerciseScrapingController {
}
