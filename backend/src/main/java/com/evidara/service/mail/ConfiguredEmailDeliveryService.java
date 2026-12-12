package com.evidara.service.mail;

import com.evidara.config.MailProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Default Phase 2 email-delivery adapter.
 * When MAIL_PROVIDER is disabled or MAIL_HOST is unconfigured, delivery is cleanly deferred
 * without fabricating success or logging sensitive raw tokens.
 */
@Service
public class ConfiguredEmailDeliveryService implements EmailDeliveryService {

    private static final Logger log = LoggerFactory.getLogger(ConfiguredEmailDeliveryService.class);

    private final MailProperties mailProperties;

    public ConfiguredEmailDeliveryService(MailProperties mailProperties) {
        this.mailProperties = mailProperties;
    }

    @Override
    public EmailDispatchResult sendEmailVerification(
            String recipientEmail,
            String fullName,
            String verificationUrl
    ) {
        return dispatchNonFake("EMAIL_VERIFICATION", recipientEmail);
    }

    @Override
    public EmailDispatchResult sendPasswordReset(
            String recipientEmail,
            String fullName,
            String resetUrl
    ) {
        return dispatchNonFake("PASSWORD_RESET", recipientEmail);
    }

    @Override
    public EmailDispatchResult sendWorkspaceInvitation(
            String recipientEmail,
            String workspaceName,
            UUID workspaceId,
            String invitedRole,
            String invitationUrl
    ) {
        return dispatchNonFake("WORKSPACE_INVITATION", recipientEmail);
    }

    private EmailDispatchResult dispatchNonFake(String templateType, String recipientEmail) {
        boolean configured = !"disabled".equalsIgnoreCase(mailProperties.provider())
                && mailProperties.host() != null
                && !mailProperties.host().isBlank();

        if (!configured) {
            log.info(
                    "Email dispatch deferred (provider='{}' not configured) for template={}",
                    mailProperties.provider(),
                    templateType
            );
            return new EmailDispatchResult(
                    false,
                    mailProperties.provider(),
                    "Email provider not configured; configure MAIL_PROVIDER and MAIL_HOST to deliver emails."
            );
        }

        // Real SMTP/API transport integration point when external mail credentials are provisioned.
        log.warn(
                "SMTP/API provider '{}' configured at host '{}' requires concrete JavaMailSender transport wiring before live send for template={}",
                mailProperties.provider(),
                mailProperties.host(),
                templateType
        );
        return new EmailDispatchResult(
                false,
                mailProperties.provider(),
                "External mail transport not enabled in this runtime."
        );
    }
}
