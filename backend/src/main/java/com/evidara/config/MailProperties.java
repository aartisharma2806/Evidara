package com.evidara.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "evidara.mail")
public record MailProperties(
        @NotBlank String provider,
        String host,
        int port,
        @NotBlank String from
) {
}
