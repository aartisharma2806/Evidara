package com.evidara.controller;

import com.evidara.config.AppProperties;
import com.evidara.config.CorsConfig;
import com.evidara.config.SecurityConfig;
import com.evidara.dto.AppInfoResponse;
import com.evidara.dto.DatabaseHealthDto;
import com.evidara.dto.HealthResponse;
import com.evidara.security.AuthRateLimitFilter;
import com.evidara.security.JwtAuthenticationFilter;
import com.evidara.security.RestAccessDeniedHandler;
import com.evidara.security.RestAuthenticationEntryPoint;
import com.evidara.service.SystemStatusService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = SystemController.class,
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {
                        AuthRateLimitFilter.class,
                        JwtAuthenticationFilter.class,
                        RestAuthenticationEntryPoint.class,
                        RestAccessDeniedHandler.class
                }
        )
)
@Import({SecurityConfig.class, CorsConfig.class})
@EnableConfigurationProperties(AppProperties.class)
class SystemControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private SystemStatusService systemStatusService;

    @Test
    void healthEndpointsReturnStructuredUpResponse() throws Exception {
        HealthResponse health = new HealthResponse(
                "Evidara Backend",
                "UP",
                Instant.parse("2026-12-12T00:00:00Z"),
                "v1",
                new DatabaseHealthDto("UP", "evidara_db", "PostgreSQL 19.0", 2L, null)
        );
        when(systemStatusService.getHealth()).thenReturn(health);

        for (String endpoint : List.of("/api/v1/health", "/api/health")) {
            mockMvc.perform(get(endpoint))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.applicationName").value("Evidara Backend"))
                    .andExpect(jsonPath("$.data.status").value("UP"))
                    .andExpect(jsonPath("$.data.apiVersion").value("v1"))
                    .andExpect(jsonPath("$.data.database.status").value("UP"));
        }
    }

    @Test
    void healthEndpointReturnsServiceUnavailableWhenDegraded() throws Exception {
        HealthResponse degraded = new HealthResponse(
                "Evidara Backend",
                "DEGRADED",
                Instant.parse("2026-12-12T00:00:00Z"),
                "v1",
                new DatabaseHealthDto("DOWN", "configured", null, 5L, "Database connectivity check failed")
        );
        when(systemStatusService.getHealth()).thenReturn(degraded);

        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("DEGRADED"))
                .andExpect(jsonPath("$.data.database.status").value("DOWN"));
    }

    @Test
    void infoEndpointsReturnApplicationMetadata() throws Exception {
        AppInfoResponse info = new AppInfoResponse(
                "Evidara Backend",
                "0.1.0",
                "Scientific Evidence & Contradiction Intelligence primary business backend",
                "test",
                "v1",
                List.of("health-check", "database-connectivity")
        );
        when(systemStatusService.getInfo()).thenReturn(info);

        for (String endpoint : List.of("/api/v1/info", "/api/info")) {
            mockMvc.perform(get(endpoint))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.name").value("Evidara Backend"))
                    .andExpect(jsonPath("$.data.version").value("0.1.0"))
                    .andExpect(jsonPath("$.data.apiVersion").value("v1"));
        }
    }
}
