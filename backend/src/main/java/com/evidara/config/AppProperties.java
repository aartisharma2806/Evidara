package com.evidara.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.List;

/**
 * Validated application configuration properties bound under the {@code evidara} prefix.
 */
@Validated
@ConfigurationProperties(prefix = "evidara")
public record AppProperties(
        @NotBlank String name,
        @NotBlank String version,
        @NotBlank String description,
        @NotBlank String apiVersion,
        @NotBlank String environment,
        @Valid CorsProperties cors,
        @Valid NlpServiceProperties nlpService
) {
    public record CorsProperties(
            @NotEmpty List<String> allowedOrigins
    ) {
    }

    public record NlpServiceProperties(
            @NotBlank String baseUrl
    ) {
    }
}
