package com.evidara.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Security, JWT, cookie, and rate-limiting properties loaded from environment configuration.
 */
@Validated
@ConfigurationProperties(prefix = "evidara.auth")
public record AuthProperties(
        String jwtSecret,
        @NotBlank String issuer,
        @Positive long accessTokenTtlSeconds,
        @Positive long refreshTokenTtlSeconds,
        @Positive long emailVerificationTtlSeconds,
        @Positive long passwordResetTtlSeconds,
        @Positive long invitationTtlSeconds,
        @Min(4) @Max(14) int bcryptStrength,
        @NotBlank String frontendBaseUrl,
        @Valid CookieProperties cookie,
        @Valid RateLimitProperties rateLimit
) {
    public record CookieProperties(
            @NotBlank String name,
            boolean secure,
            @NotBlank String sameSite
    ) {
    }

    public record RateLimitProperties(
            boolean enabled,
            @Positive int maxRequests,
            @Positive int windowSeconds
    ) {
    }
}
