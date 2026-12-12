package com.evidara.dto;

import java.time.Instant;

public record HealthResponse(
        String applicationName,
        String status,
        Instant timestamp,
        String apiVersion,
        DatabaseHealthDto database
) {
}
