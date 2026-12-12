package com.evidara.dto.workspace;

import com.evidara.entity.Workspace;
import com.evidara.entity.WorkspaceRole;

import java.time.Instant;
import java.util.UUID;

public record WorkspaceResponse(
        UUID id,
        String name,
        String slug,
        String description,
        WorkspaceRole role,
        long memberCount,
        UUID createdBy,
        Instant createdAt,
        Instant updatedAt
) {
    public static WorkspaceResponse from(Workspace workspace, WorkspaceRole role, long memberCount) {
        return new WorkspaceResponse(
                workspace.getId(),
                workspace.getName(),
                workspace.getSlug(),
                workspace.getDescription(),
                role,
                memberCount,
                workspace.getCreatedBy().getId(),
                workspace.getCreatedAt(),
                workspace.getUpdatedAt()
        );
    }
}
