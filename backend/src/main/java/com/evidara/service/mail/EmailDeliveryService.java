package com.evidara.service.mail;

import java.util.UUID;

/**
 * Abstraction for transactional account and workspace email delivery.
 * Implementations must connect to a configured email provider in production and
 * must never log sensitive raw tokens or verification URLs.
 */
public interface EmailDeliveryService {

    EmailDispatchResult sendEmailVerification(
            String recipientEmail,
            String fullName,
            String verificationUrl
    );

    EmailDispatchResult sendPasswordReset(
            String recipientEmail,
            String fullName,
            String resetUrl
    );

    EmailDispatchResult sendWorkspaceInvitation(
            String recipientEmail,
            String workspaceName,
            UUID workspaceId,
            String invitedRole,
            String invitationUrl
    );

    record EmailDispatchResult(
            boolean delivered,
            String provider,
            String statusMessage
    ) {
    }
}
