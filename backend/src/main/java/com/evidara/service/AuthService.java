package com.evidara.service;

import com.evidara.config.AuthProperties;
import com.evidara.dto.auth.AuthResponse;
import com.evidara.dto.auth.ChangePasswordRequest;
import com.evidara.dto.auth.ForgotPasswordRequest;
import com.evidara.dto.auth.LoginRequest;
import com.evidara.dto.auth.RegisterRequest;
import com.evidara.dto.auth.ResendVerificationRequest;
import com.evidara.dto.auth.ResetPasswordRequest;
import com.evidara.dto.auth.UpdateProfileRequest;
import com.evidara.dto.auth.UserProfileResponse;
import com.evidara.dto.auth.VerifyEmailRequest;
import com.evidara.entity.AccountStatus;
import com.evidara.entity.EmailVerificationToken;
import com.evidara.entity.PasswordResetToken;
import com.evidara.entity.RefreshToken;
import com.evidara.entity.User;
import com.evidara.exception.ConflictException;
import com.evidara.exception.EvidaraException;
import com.evidara.exception.ForbiddenException;
import com.evidara.exception.GoneException;
import com.evidara.exception.ResourceNotFoundException;
import com.evidara.exception.UnauthorizedException;
import com.evidara.repository.EmailVerificationTokenRepository;
import com.evidara.repository.PasswordResetTokenRepository;
import com.evidara.repository.RefreshTokenRepository;
import com.evidara.repository.UserRepository;
import com.evidara.security.JwtService;
import com.evidara.security.TokenHashUtil;
import com.evidara.service.mail.EmailDeliveryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthProperties authProperties;
    private final EmailDeliveryService emailDeliveryService;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            EmailVerificationTokenRepository emailVerificationTokenRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthProperties authProperties,
            EmailDeliveryService emailDeliveryService
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authProperties = authProperties;
        this.emailDeliveryService = emailDeliveryService;
    }

    @Transactional
    public AuthSessionResult register(RegisterRequest request) {
        String normalizedEmail = User.normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException(
                    "EMAIL_ALREADY_REGISTERED",
                    "An account with this email address already exists"
            );
        }

        User user = new User(
                UUID.randomUUID(),
                request.fullName(),
                normalizedEmail,
                passwordEncoder.encode(request.password())
        );
        user = userRepository.save(user);

        issueEmailVerificationToken(user);
        return createAuthSession(user, UUID.randomUUID());
    }

    @Transactional
    public AuthSessionResult login(LoginRequest request) {
        String normalizedEmail = User.normalizeEmail(request.email());
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ForbiddenException("ACCOUNT_INACTIVE", "Account is not active");
        }

        return createAuthSession(user, UUID.randomUUID());
    }

    @Transactional(noRollbackFor = UnauthorizedException.class)
    public AuthSessionResult refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new UnauthorizedException("Refresh token is missing");
        }

        String tokenHash = TokenHashUtil.sha256Hex(rawRefreshToken);
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        Instant now = Instant.now();
        if (existing.isRevoked()) {
            log.warn("Refresh token reuse detected for userId={} family={}", existing.getUser().getId(), existing.getTokenFamily());
            refreshTokenRepository.revokeActiveByFamily(existing.getTokenFamily(), now);
            throw new UnauthorizedException("Refresh token has already been rotated or revoked");
        }

        if (existing.isExpired(now)) {
            existing.setRevokedAt(now);
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Refresh token has expired");
        }

        User user = existing.getUser();
        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            existing.setRevokedAt(now);
            refreshTokenRepository.save(existing);
            throw new ForbiddenException("ACCOUNT_INACTIVE", "Account is not active");
        }

        AuthSessionResult nextSession = createAuthSession(user, existing.getTokenFamily());
        existing.setRevokedAt(now);
        existing.setReplacedByTokenId(nextSession.refreshTokenId());
        refreshTokenRepository.save(existing);
        return nextSession;
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        String tokenHash = TokenHashUtil.sha256Hex(rawRefreshToken);
        refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
            if (!token.isRevoked()) {
                token.setRevokedAt(Instant.now());
                refreshTokenRepository.save(token);
            }
        });
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUser(UUID userId) {
        User user = findActiveUser(userId);
        return UserProfileResponse.from(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        User user = findActiveUser(userId);
        user.setFullName(request.fullName());
        user = userRepository.save(user);
        return UserProfileResponse.from(user);
    }

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        User user = findActiveUser(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        refreshTokenRepository.revokeActiveByUserId(user.getId(), Instant.now());
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = User.normalizeEmail(request.email());
        userRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(user -> user.getAccountStatus() == AccountStatus.ACTIVE)
                .ifPresent(user -> {
                    String rawToken = TokenHashUtil.generateOpaqueToken();
                    PasswordResetToken token = new PasswordResetToken(
                            UUID.randomUUID(),
                            user,
                            TokenHashUtil.sha256Hex(rawToken),
                            Instant.now().plusSeconds(authProperties.passwordResetTtlSeconds())
                    );
                    passwordResetTokenRepository.save(token);

                    String resetUrl = authProperties.frontendBaseUrl() + "/reset-password?token=" + rawToken;
                    emailDeliveryService.sendPasswordReset(user.getEmail(), user.getFullName(), resetUrl);
                });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String hash = TokenHashUtil.sha256Hex(request.token());
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new EvidaraException("INVALID_RESET_TOKEN", "Password reset token is invalid"));

        Instant now = Instant.now();
        if (resetToken.getUsedAt() != null) {
            throw new ConflictException("TOKEN_ALREADY_USED", "Password reset token has already been used");
        }
        if (!resetToken.getExpiresAt().isAfter(now)) {
            throw new GoneException("TOKEN_EXPIRED", "Password reset token has expired");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetToken.setUsedAt(now);
        passwordResetTokenRepository.save(resetToken);
        refreshTokenRepository.revokeActiveByUserId(user.getId(), now);
    }

    @Transactional
    public void verifyEmail(VerifyEmailRequest request) {
        String hash = TokenHashUtil.sha256Hex(request.token());
        EmailVerificationToken verificationToken = emailVerificationTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new EvidaraException("INVALID_VERIFICATION_TOKEN", "Verification token is invalid"));

        Instant now = Instant.now();
        if (verificationToken.getUsedAt() != null) {
            throw new ConflictException("TOKEN_ALREADY_USED", "Verification token has already been used");
        }
        if (!verificationToken.getExpiresAt().isAfter(now)) {
            throw new GoneException("TOKEN_EXPIRED", "Verification token has expired");
        }

        User user = verificationToken.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);

        verificationToken.setUsedAt(now);
        emailVerificationTokenRepository.save(verificationToken);
    }

    @Transactional
    public void resendVerification(ResendVerificationRequest request) {
        String normalizedEmail = User.normalizeEmail(request.email());
        userRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(user -> user.getAccountStatus() == AccountStatus.ACTIVE && !user.isEmailVerified())
                .ifPresent(this::issueEmailVerificationToken);
    }

    private void issueEmailVerificationToken(User user) {
        String rawToken = TokenHashUtil.generateOpaqueToken();
        EmailVerificationToken verificationToken = new EmailVerificationToken(
                UUID.randomUUID(),
                user,
                TokenHashUtil.sha256Hex(rawToken),
                Instant.now().plusSeconds(authProperties.emailVerificationTtlSeconds())
        );
        emailVerificationTokenRepository.save(verificationToken);

        String verifyUrl = authProperties.frontendBaseUrl() + "/verify-email?token=" + rawToken;
        emailDeliveryService.sendEmailVerification(user.getEmail(), user.getFullName(), verifyUrl);
    }

    private AuthSessionResult createAuthSession(User user, UUID tokenFamily) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = TokenHashUtil.generateOpaqueToken();
        RefreshToken refreshToken = new RefreshToken(
                UUID.randomUUID(),
                user,
                TokenHashUtil.sha256Hex(rawRefreshToken),
                tokenFamily,
                Instant.now().plusSeconds(authProperties.refreshTokenTtlSeconds())
        );
        refreshToken = refreshTokenRepository.save(refreshToken);

        AuthResponse response = new AuthResponse(
                accessToken,
                "Bearer",
                authProperties.accessTokenTtlSeconds(),
                UserProfileResponse.from(user)
        );
        return new AuthSessionResult(response, rawRefreshToken, refreshToken.getId());
    }

    private User findActiveUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account was not found"));
        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ForbiddenException("ACCOUNT_INACTIVE", "Account is not active");
        }
        return user;
    }

    public record AuthSessionResult(
            AuthResponse authResponse,
            String rawRefreshToken,
            UUID refreshTokenId
    ) {
    }
}
