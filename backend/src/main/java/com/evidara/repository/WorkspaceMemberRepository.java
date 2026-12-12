package com.evidara.repository;

import com.evidara.entity.WorkspaceMember;
import com.evidara.entity.WorkspaceRole;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WorkspaceMemberRepository extends JpaRepository<WorkspaceMember, UUID> {

    @EntityGraph(attributePaths = {"workspace", "workspace.createdBy"})
    List<WorkspaceMember> findAllByUserIdOrderByJoinedAtAsc(UUID userId);

    @EntityGraph(attributePaths = {"workspace", "user"})
    Optional<WorkspaceMember> findByWorkspaceIdAndUserId(UUID workspaceId, UUID userId);

    @EntityGraph(attributePaths = {"user"})
    List<WorkspaceMember> findAllByWorkspaceIdOrderByJoinedAtAsc(UUID workspaceId);

    @EntityGraph(attributePaths = {"user", "workspace"})
    Optional<WorkspaceMember> findByIdAndWorkspaceId(UUID id, UUID workspaceId);

    boolean existsByWorkspaceIdAndUserId(UUID workspaceId, UUID userId);

    long countByWorkspaceIdAndRole(UUID workspaceId, WorkspaceRole role);

    long countByWorkspaceId(UUID workspaceId);
}
