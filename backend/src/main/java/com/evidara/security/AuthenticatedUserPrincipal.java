package com.evidara.security;

import com.evidara.entity.AccountStatus;
import com.evidara.entity.User;

import java.util.UUID;

public record AuthenticatedUserPrincipal(
        UUID userId,
        String email,
        String fullName,
        AccountStatus accountStatus,
        boolean emailVerified
) {
    public static AuthenticatedUserPrincipal from(User user) {
        return new AuthenticatedUserPrincipal(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getAccountStatus(),
                user.isEmailVerified()
        );
    }
}
