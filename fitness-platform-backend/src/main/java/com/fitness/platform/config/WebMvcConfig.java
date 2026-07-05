package com.fitness.platform.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Web MVC configuration for static resource handling.
 * Maps /api/exercises/images/** to serve exercise images from multiple
 * locations.
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Map /api/exercises/images/** to both:
        // 1. Docker volume mount: /app/static/exercises/
        // 2. Classpath fallback for local dev: classpath:static/exercises/
        registry.addResourceHandler("/api/exercises/images/**")
                .addResourceLocations("file:/app/static/exercises/", "classpath:static/exercises/")
                .setCachePeriod(86400); // Cache for 1 day
    }
}
