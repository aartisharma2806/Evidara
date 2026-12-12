package com.evidara.service;

import com.evidara.config.AppProperties;
import com.evidara.dto.AppInfoResponse;
import com.evidara.dto.DatabaseHealthDto;
import com.evidara.dto.HealthResponse;
import com.evidara.health.DatabaseConnectivityChecker;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

/**
 * Provides application metadata and operational health checks for Phase 1.
 */
@Service
public class SystemStatusService {

    private static final List<String> PHASE_1_CAPABILITIES = List.of(
            "health-check",
            "database-connectivity",
            "flyway-migrations",
            "openapi-documentation",
            "security-foundation"
    );

    private final AppProperties appProperties;
    private final DatabaseConnectivityChecker connectivityChecker;

    public SystemStatusService(
            AppProperties appProperties,
            DatabaseConnectivityChecker connectivityChecker
    ) {
        this.appProperties = appProperties;
        this.connectivityChecker = connectivityChecker;
    }

    public HealthResponse getHealth() {
        DatabaseHealthDto databaseHealth = connectivityChecker.check();
        String overallStatus = "UP".equalsIgnoreCase(databaseHealth.status()) ? "UP" : "DEGRADED";

        return new HealthResponse(
                appProperties.name(),
                overallStatus,
                Instant.now(),
                appProperties.apiVersion(),
                databaseHealth
        );
    }

    public AppInfoResponse getInfo() {
        return new AppInfoResponse(
                appProperties.name(),
                appProperties.version(),
                appProperties.description(),
                appProperties.environment(),
                appProperties.apiVersion(),
                PHASE_1_CAPABILITIES
        );
    }
}
