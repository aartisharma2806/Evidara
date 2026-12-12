package com.evidara.security;

import com.evidara.config.AuthProperties;
import com.evidara.entity.User;
import com.evidara.exception.UnauthorizedException;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private AuthProperties buildProperties(String secret, long accessTtlSeconds) {
        return new AuthProperties(
                secret,
                "evidara-backend",
                accessTtlSeconds,
                604800L,
                86400L,
                3600L,
                604800L,
                4,
                "http://localhost:5173",
                new AuthProperties.CookieProperties("evidara_refresh_token", false, "Lax"),
                new AuthProperties.RateLimitProperties(false, 10, 60)
        );
    }

    @Test
    void rejectsMissingOrShortJwtSecretOnStartup() {
        assertThatThrownBy(() -> new JwtService(buildProperties("", 900)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("JWT_SECRET");

        assertThatThrownBy(() -> new JwtService(buildProperties("too-short-secret", 900)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("32 bytes");
    }

    @Test
    void generatesAndValidatesAccessTokenAndRejectsTampering() {
        JwtService jwtService = new JwtService(
                buildProperties("evidara-unit-test-secret-key-with-more-than-32-bytes-ok", 900)
        );
        UUID userId = UUID.randomUUID();
        User user = new User(userId, "Dr. Ada Lovelace", "ada@evidara.org", "$2a$04$hash");

        String token = jwtService.generateAccessToken(user);
        UUID parsedId = jwtService.parseAndValidateSubject(token);
        assertThat(parsedId).isEqualTo(userId);

        String tamperedToken = token.substring(0, token.length() - 4) + "abcd";
        assertThatThrownBy(() -> jwtService.parseAndValidateSubject(tamperedToken))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void rejectsTokensSignedByDifferentKey() {
        JwtService issuer = new JwtService(
                buildProperties("evidara-secret-key-one-with-more-than-32-bytes-length", 900)
        );
        JwtService verifier = new JwtService(
                buildProperties("evidara-secret-key-two-with-more-than-32-bytes-length", 900)
        );
        User user = new User(UUID.randomUUID(), "Researcher", "res@evidara.org", "$2a$04$hash");

        String token = issuer.generateAccessToken(user);
        assertThatThrownBy(() -> verifier.parseAndValidateSubject(token))
                .isInstanceOf(UnauthorizedException.class);
    }
}
