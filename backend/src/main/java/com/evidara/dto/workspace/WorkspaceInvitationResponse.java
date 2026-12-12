package com.evidara.dto.workspace;

import com.evidara.entity.InvitationStatus;
import com.evidara.entity.WorkspaceInvitation;
import com.evidara.entity.WorkspaceRole;

import java.time.Instant;
import java.util.UUID;

/**
 * Invitation representation returned to callers. Intentionally excludes token hashes and raw tokens.
 */
public record WorkspaceInvitationResponse(
        UUID id,
        UUID workspaceId,
        String workspaceName,
        String email,
        WorkspaceRole role,
        InvitationStatus status,
        String invitedByEmail,
        Instant expiresAt,
        Instant createdAt
) {
    public static WorkspaceInvitationResponse from(WorkspaceInvitation invitation, InvitationStatus effectiveStatus) {
        return new WorkspaceInvitationResponse(
                invitation.getId(),
                invitation.getWorkspace().getId(),
                invitation.getWorkspace().getName(),
                invitation.getEmail(),
                invitation.getRole(),
                effectiveStatus,
                invitation.getInvitedBy().getEmail(),
                invitation.getExpiresAt(),
                invitation.getCreatedAt()
        );
    }
}
