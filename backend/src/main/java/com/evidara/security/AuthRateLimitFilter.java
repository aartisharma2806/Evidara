package com.evidara.security;

import com.evidara.config.AuthProperties;
import com.evidara.dto.ApiError;
import com.evidara.dto.ApiResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Fixed-window abuse protection filter applied to sensitive authentication endpoints.
 */
@Component
public class AuthRateLimitFilter extends OncePerRequestFilter {

    private static final Set<String> PROTECTED_AUTH_PATHS = Set.of(
            "/api/v1/auth/login",
            "/api/v1/auth/register",
            "/api/v1/auth/forgot-password",
            "/api/v1/auth/reset-password",
            "/api/v1/auth/resend-verification",
            "/api/v1/auth/refresh"
    );

    private final AuthProperties authProperties;
    private final JsonMapper jsonMapper;
    private final Map<String, Deque<Long>> requestWindows = new ConcurrentHashMap<>();

    public AuthRateLimitFilter(AuthProperties authProperties, JsonMapper jsonMapper) {
        this.authProperties = authProperties;
        this.jsonMapper = jsonMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (!authProperties.rateLimit().enabled()) {
            return true;
        }
        if (!HttpMethod.POST.matches(request.getMethod())) {
            return true;
        }
        return !PROTECTED_AUTH_PATHS.contains(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String key = resolveClientKey(request) + ":" + request.getRequestURI();
        long nowMillis = System.currentTimeMillis();
        long windowMillis = authProperties.rateLimit().windowSeconds() * 1000L;
        int maxRequests = authProperties.rateLimit().maxRequests();

        Deque<Long> timestamps = requestWindows.computeIfAbsent(key, ignored -> new ArrayDeque<>());
        boolean allowed;
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && nowMillis - timestamps.peekFirst() >= windowMillis) {
                timestamps.pollFirst();
            }
            if (timestamps.size() < maxRequests) {
                timestamps.addLast(nowMillis);
                allowed = true;
            } else {
                allowed = false;
            }
        }

        if (!allowed) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", String.valueOf(authProperties.rateLimit().windowSeconds()));
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            ApiError error = new ApiError(
                    "RATE_LIMIT_EXCEEDED",
                    "Too many authentication attempts. Please wait and try again.",
                    List.of(),
                    request.getRequestURI(),
                    Instant.now()
            );
            jsonMapper.writeValue(response.getWriter(), ApiResponse.error(error));
            return;
        }

        filterChain.doFilter(request, response);
    }

    public void reset() {
        requestWindows.clear();
    }

    private String resolveClientKey(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
