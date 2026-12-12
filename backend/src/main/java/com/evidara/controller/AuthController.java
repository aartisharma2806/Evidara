package com.evidara.controller;

import com.evidara.config.AuthProperties;
import com.evidara.dto.ApiResponse;
import com.evidara.dto.auth.AuthResponse;
import com.evidara.dto.auth.ChangePasswordRequest;
import com.evidara.dto.auth.ForgotPasswordRequest;
import com.evidara.dto.auth.LoginRequest;
import com.evidara.dto.auth.MessageResponse;
import com.evidara.dto.auth.RegisterRequest;
import com.evidara.dto.auth.ResendVerificationRequest;
import com.evidara.dto.auth.ResetPasswordRequest;
import com.evidara.dto.auth.UserProfileResponse;
import com.evidara.dto.auth.VerifyEmailRequest;
import com.evidara.security.SecurityUtils;
import com.evidara.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Registration, login, token rotation, verification, and password reset endpoints")
public class AuthController {

    private final AuthService authService;
    private final AuthProperties authProperties;

    public AuthController(AuthService authService, AuthProperties authProperties) {
        this.authService = authService;
        this.authProperties = authProperties;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new user account")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response
    ) {
        AuthService.AuthSessionResult session = authService.register(request);
        addRefreshCookie(response, session.rawRefreshToken(), authProperties.refreshTokenTtlSeconds());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(session.authResponse()));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate with email and password")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthService.AuthSessionResult session = authService.login(request);
        addRefreshCookie(response, session.rawRefreshToken(), authProperties.refreshTokenTtlSeconds());
        return ResponseEntity.ok(ApiResponse.ok(session.authResponse()));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate refresh token cookie and issue a fresh JWT access token")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        String rawRefreshToken = extractRefreshCookie(request);
        try {
            AuthService.AuthSessionResult session = authService.refresh(rawRefreshToken);
            addRefreshCookie(response, session.rawRefreshToken(), authProperties.refreshTokenTtlSeconds());
            return ResponseEntity.ok(ApiResponse.ok(session.authResponse()));
        } catch (RuntimeException ex) {
            clearRefreshCookie(response);
            throw ex;
        }
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke active refresh token and clear auth cookie")
    public ResponseEntity<ApiResponse<MessageResponse>> logout(
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        authService.logout(extractRefreshCookie(request));
        clearRefreshCookie(response);
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse("Logged out successfully")));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> me() {
        UserProfileResponse profile = authService.getCurrentUser(SecurityUtils.requireCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change password for current authenticated user")
    public ResponseEntity<ApiResponse<MessageResponse>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            HttpServletResponse response
    ) {
        authService.changePassword(SecurityUtils.requireCurrentUserId(), request);
        clearRefreshCookie(response);
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse("Password changed successfully. Please sign in again.")));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request password reset instructions")
    public ResponseEntity<ApiResponse<MessageResponse>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse(
                "If an active account exists for this email address, password reset instructions have been issued."
        )));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Complete password reset using a valid reset token")
    public ResponseEntity<ApiResponse<MessageResponse>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request
    ) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse("Password has been reset successfully.")));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Verify user email address using verification token")
    public ResponseEntity<ApiResponse<MessageResponse>> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest request
    ) {
        authService.verifyEmail(request);
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse("Email address verified successfully.")));
    }

    @PostMapping("/resend-verification")
    @Operation(summary = "Re-issue email verification instructions")
    public ResponseEntity<ApiResponse<MessageResponse>> resendVerification(
            @Valid @RequestBody ResendVerificationRequest request
    ) {
        authService.resendVerification(request);
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse(
                "If this account requires email verification, a verification message has been queued."
        )));
    }

    private String extractRefreshCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        String cookieName = authProperties.cookie().name();
        return Arrays.stream(cookies)
                .filter(cookie -> cookieName.equals(cookie.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }

    private void addRefreshCookie(HttpServletResponse response, String tokenValue, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from(authProperties.cookie().name(), tokenValue)
                .httpOnly(true)
                .secure(authProperties.cookie().secure())
                .sameSite(authProperties.cookie().sameSite())
                .path("/api/v1/auth")
                .maxAge(maxAgeSeconds)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        ResponseCookie cleared = ResponseCookie.from(authProperties.cookie().name(), "")
                .httpOnly(true)
                .secure(authProperties.cookie().secure())
                .sameSite(authProperties.cookie().sameSite())
                .path("/api/v1/auth")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cleared.toString());
    }
}
