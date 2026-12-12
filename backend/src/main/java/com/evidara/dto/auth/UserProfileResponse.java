package com.evidara.dto.auth;

import com.evidara.entity.AccountStatus;
import com.evidara.entity.User;

import java.time.Instant;
import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String fullName,
        String email,
        AccountStatus accountStatus,
        boolean emailVerified,
        Instant createdAt
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getAccountStatus(),
                user.isEmailVerified(),
                user.getCreatedAt()
        );
    }
}
