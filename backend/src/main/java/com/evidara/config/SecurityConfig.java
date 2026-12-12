package com.evidara.config;

import com.evidara.security.AuthRateLimitFilter;
import com.evidara.security.JwtAuthenticationFilter;
import com.evidara.security.RestAccessDeniedHandler;
import com.evidara.security.RestAuthenticationEntryPoint;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Phase 2 stateless JWT security configuration with explicit public routes,
 * BCrypt password encoding, rate limiting, and consistent JSON auth/forbidden handlers.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder(ObjectProvider<AuthProperties> authPropertiesProvider) {
        AuthProperties props = authPropertiesProvider.getIfAvailable();
        int strength = props != null ? props.bcryptStrength() : 10;
        return new BCryptPasswordEncoder(strength);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            ObjectProvider<JwtAuthenticationFilter> jwtFilterProvider,
            ObjectProvider<AuthRateLimitFilter> rateLimitFilterProvider,
            ObjectProvider<RestAuthenticationEntryPoint> entryPointProvider,
            ObjectProvider<RestAccessDeniedHandler> accessDeniedHandlerProvider
    ) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(
                                "/api/health",
                                "/api/info",
                                "/api/v1/health",
                                "/api/v1/info",
                                "/actuator/health",
                                "/actuator/health/**",
                                "/actuator/info",
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html"
                        ).permitAll()
                        .requestMatchers(HttpMethod.POST,
                                "/api/v1/auth/register",
                                "/api/v1/auth/login",
                                "/api/v1/auth/refresh",
                                "/api/v1/auth/logout",
                                "/api/v1/auth/forgot-password",
                                "/api/v1/auth/reset-password",
                                "/api/v1/auth/verify-email",
                                "/api/v1/auth/resend-verification"
                        ).permitAll()
                        .anyRequest().authenticated()
                );

        RestAuthenticationEntryPoint entryPoint = entryPointProvider.getIfAvailable();
        RestAccessDeniedHandler accessDeniedHandler = accessDeniedHandlerProvider.getIfAvailable();
        if (entryPoint != null || accessDeniedHandler != null) {
            http.exceptionHandling(ex -> {
                if (entryPoint != null) {
                    ex.authenticationEntryPoint(entryPoint);
                }
                if (accessDeniedHandler != null) {
                    ex.accessDeniedHandler(accessDeniedHandler);
                }
            });
        }

        JwtAuthenticationFilter jwtFilter = jwtFilterProvider.getIfAvailable();
        if (jwtFilter != null) {
            http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        }

        AuthRateLimitFilter rateLimitFilter = rateLimitFilterProvider.getIfAvailable();
        if (rateLimitFilter != null) {
            if (jwtFilter != null) {
                http.addFilterBefore(rateLimitFilter, JwtAuthenticationFilter.class);
            } else {
                http.addFilterBefore(rateLimitFilter, UsernamePasswordAuthenticationFilter.class);
            }
        }

        return http.build();
    }
}
