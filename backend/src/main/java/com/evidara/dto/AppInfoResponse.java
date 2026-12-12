package com.evidara.dto;

import java.util.List;

public record AppInfoResponse(
        String name,
        String version,
        String description,
        String environment,
        String apiVersion,
        List<String> capabilities
) {
}
