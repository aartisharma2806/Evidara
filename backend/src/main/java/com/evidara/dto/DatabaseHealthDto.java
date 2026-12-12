package com.evidara.dto;

public record DatabaseHealthDto(
        String status,
        String database,
        String product,
        Long responseTimeMs,
        String error
) {
}
