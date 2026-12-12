package com.evidara.service;

import com.evidara.entity.WorkspaceMember;
import com.evidara.entity.WorkspaceRole;
import com.evidara.exception.ForbiddenException;
import com.evidara.repository.WorkspaceMemberRepository;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Enforces service-layer multi-tenant workspace membership and RBAC checks.
 * Never trusts client-supplied workspace IDs without verifying the caller's membership row.
 */
@Service
public class WorkspaceAuthorizationService {

    private final WorkspaceMemberRepository workspaceMemberRepository;

    public WorkspaceAuthorizationService(WorkspaceMemberRepository workspaceMemberRepository) {
        this.workspaceMemberRepository = workspaceMemberRepository;
    }

    public WorkspaceMember requireMembership(UUID workspaceId, UUID userId) {
        return workspaceMemberRepository.findByWorkspaceIdAndUserId(workspaceId, userId)
                .orElseThrow(() -> new ForbiddenException(
                        "WORKSPACE_ACCESS_DENIED",
                        "You do not have access to this workspace"
                ));
    }

    public WorkspaceMember requireAdminOrOwner(UUID workspaceId, UUID userId) {
        WorkspaceMember member = requireMembership(workspaceId, userId);
        if (!member.getRole().canManageWorkspace()) {
            throw new ForbiddenException(
                    "INSUFFICIENT_WORKSPACE_ROLE",
                    "Workspace Owner or Admin permission is required"
            );
        }
        return member;
    }

    public WorkspaceMember requireOwner(UUID workspaceId, UUID userId) {
        WorkspaceMember member = requireMembership(workspaceId, userId);
        if (member.getRole() != WorkspaceRole.OWNER) {
            throw new ForbiddenException(
                    "OWNER_ROLE_REQUIRED",
                    "Workspace Owner permission is required"
            );
        }
        return member;
    }
}
