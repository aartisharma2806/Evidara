package com.evidara.repository;

import com.evidara.entity.InvitationStatus;
import com.evidara.entity.WorkspaceInvitation;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WorkspaceInvitationRepository extends JpaRepository<WorkspaceInvitation, UUID> {

    @EntityGraph(attributePaths = {"workspace", "invitedBy"})
    Optional<WorkspaceInvitation> findByTokenHash(String tokenHash);

    @EntityGraph(attributePaths = {"invitedBy"})
    List<WorkspaceInvitation> findAllByWorkspaceIdOrderByCreatedAtDesc(UUID workspaceId);

    @EntityGraph(attributePaths = {"workspace", "invitedBy"})
    Optional<WorkspaceInvitation> findByIdAndWorkspaceId(UUID id, UUID workspaceId);

    boolean existsByWorkspaceIdAndEmailAndStatusAndExpiresAtAfter(
            UUID workspaceId,
            String email,
            InvitationStatus status,
            Instant now
    );
}
