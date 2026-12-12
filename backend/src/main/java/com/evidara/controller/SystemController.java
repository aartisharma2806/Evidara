package com.evidara.controller;

import com.evidara.dto.ApiResponse;
import com.evidara.dto.AppInfoResponse;
import com.evidara.dto.HealthResponse;
import com.evidara.service.SystemStatusService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * System health and metadata endpoints.
 * Supports both versioned (/api/v1/*) and root (/api/*) routes.
 */
@RestController
@Tag(name = "System", description = "Service health and application metadata endpoints")
public class SystemController {

    private final SystemStatusService systemStatusService;

    public SystemController(SystemStatusService systemStatusService) {
        this.systemStatusService = systemStatusService;
    }

    @GetMapping({"/api/v1/health", "/api/health"})
    @Operation(summary = "Get service health and database connectivity status")
    public ResponseEntity<ApiResponse<HealthResponse>> getHealth() {
        HealthResponse health = systemStatusService.getHealth();
        HttpStatus httpStatus = "UP".equalsIgnoreCase(health.status())
                ? HttpStatus.OK
                : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(httpStatus).body(ApiResponse.ok(health));
    }

    @GetMapping({"/api/v1/info", "/api/info"})
    @Operation(summary = "Get application name, version, and phase capabilities")
    public ResponseEntity<ApiResponse<AppInfoResponse>> getInfo() {
        return ResponseEntity.ok(ApiResponse.ok(systemStatusService.getInfo()));
    }
}
