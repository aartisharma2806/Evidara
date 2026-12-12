package com.evidara.service;

import com.evidara.dto.workspace.CreateWorkspaceRequest;
import com.evidara.dto.workspace.UpdateMemberRoleRequest;
import com.evidara.dto.workspace.UpdateWorkspaceRequest;
import com.evidara.dto.workspace.WorkspaceMemberResponse;
import com.evidara.dto.workspace.WorkspaceResponse;
import com.evidara.entity.User;
import com.evidara.entity.Workspace;
import com.evidara.entity.WorkspaceMember;
import com.evidara.entity.WorkspaceRole;
import com.evidara.exception.ConflictException;
import com.evidara.exception.ForbiddenException;
import com.evidara.exception.ResourceNotFoundException;
import com.evidara.repository.UserRepository;
import com.evidara.repository.WorkspaceMemberRepository;
import com.evidara.repository.WorkspaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository workspaceMemberRepository;
    private final UserRepository userRepository;
    private final WorkspaceAuthorizationService authorizationService;

    public WorkspaceService(
            WorkspaceRepository workspaceRepository,
            WorkspaceMemberRepository workspaceMemberRepository,
            UserRepository userRepository,
            WorkspaceAuthorizationService authorizationService
    ) {
        this.workspaceRepository = workspaceRepository;
        this.workspaceMemberRepository = workspaceMemberRepository;
        this.userRepository = userRepository;
        this.authorizationService = authorizationService;
    }

    @Transactional
    public WorkspaceResponse createWorkspace(UUID currentUserId, CreateWorkspaceRequest request) {
        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));

        String slug = resolveUniqueSlug(request.slug(), request.name());
        Workspace workspace = new Workspace(
                UUID.randomUUID(),
                request.name(),
                slug,
                request.description(),
                creator
        );
        workspace = workspaceRepository.save(workspace);

        WorkspaceMember ownerMembership = new WorkspaceMember(
                UUID.randomUUID(),
                workspace,
                creator,
                WorkspaceRole.OWNER
        );
        workspaceMemberRepository.save(ownerMembership);

        return WorkspaceResponse.from(workspace, WorkspaceRole.OWNER, 1L);
    }

    @Transactional(readOnly = true)
    public List<WorkspaceResponse> listUserWorkspaces(UUID currentUserId) {
        return workspaceMemberRepository.findAllByUserIdOrderByJoinedAtAsc(currentUserId).stream()
                .map(membership -> {
                    Workspace workspace = membership.getWorkspace();
                    long memberCount = workspaceMemberRepository.countByWorkspaceId(workspace.getId());
                    return WorkspaceResponse.from(workspace, membership.getRole(), memberCount);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public WorkspaceResponse getWorkspace(UUID workspaceId, UUID currentUserId) {
        WorkspaceMember membership = authorizationService.requireMembership(workspaceId, currentUserId);
        long memberCount = workspaceMemberRepository.countByWorkspaceId(workspaceId);
        return WorkspaceResponse.from(membership.getWorkspace(), membership.getRole(), memberCount);
    }

    @Transactional
    public WorkspaceResponse updateWorkspace(
            UUID workspaceId,
            UUID currentUserId,
            UpdateWorkspaceRequest request
    ) {
        WorkspaceMember membership = authorizationService.requireAdminOrOwner(workspaceId, currentUserId);
        Workspace workspace = membership.getWorkspace();
        workspace.setName(request.name());
        workspace.setDescription(request.description());
        workspace = workspaceRepository.save(workspace);

        long memberCount = workspaceMemberRepository.countByWorkspaceId(workspaceId);
        return WorkspaceResponse.from(workspace, membership.getRole(), memberCount);
    }

    @Transactional
    public void deleteWorkspace(UUID workspaceId, UUID currentUserId) {
        WorkspaceMember membership = authorizationService.requireOwner(workspaceId, currentUserId);
        workspaceRepository.delete(membership.getWorkspace());
    }

    @Transactional(readOnly = true)
    public List<WorkspaceMemberResponse> listMembers(UUID workspaceId, UUID currentUserId) {
        authorizationService.requireMembership(workspaceId, currentUserId);
        return workspaceMemberRepository.findAllByWorkspaceIdOrderByJoinedAtAsc(workspaceId).stream()
                .map(WorkspaceMemberResponse::from)
                .toList();
    }

    @Transactional
    public WorkspaceMemberResponse updateMemberRole(
            UUID workspaceId,
            UUID memberId,
            UUID currentUserId,
            UpdateMemberRoleRequest request
    ) {
        WorkspaceMember caller = authorizationService.requireAdminOrOwner(workspaceId, currentUserId);
        WorkspaceMember target = workspaceMemberRepository.findByIdAndWorkspaceId(memberId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Workspace member was not found"));

        if (target.getRole() == WorkspaceRole.OWNER && caller.getRole() != WorkspaceRole.OWNER) {
            throw new ForbiddenException(
                    "CANNOT_MODIFY_OWNER",
                    "Admins cannot demote or modify the workspace owner"
            );
        }

        if (request.role() == WorkspaceRole.OWNER && caller.getRole() != WorkspaceRole.OWNER) {
            throw new ForbiddenException(
                    "CANNOT_ASSIGN_OWNER",
                    "Only a workspace owner can assign the Owner role"
            );
        }

        if (target.getRole() == WorkspaceRole.OWNER && request.role() != WorkspaceRole.OWNER) {
            long ownerCount = workspaceMemberRepository.countByWorkspaceIdAndRole(workspaceId, WorkspaceRole.OWNER);
            if (ownerCount <= 1) {
                throw new ConflictException(
                        "SOLE_OWNER_REQUIRED",
                        "Cannot demote the sole workspace owner"
                );
            }
        }

        target.setRole(request.role());
        target = workspaceMemberRepository.save(target);
        return WorkspaceMemberResponse.from(target);
    }

    @Transactional
    public void removeMember(UUID workspaceId, UUID memberId, UUID currentUserId) {
        authorizationService.requireAdminOrOwner(workspaceId, currentUserId);
        WorkspaceMember target = workspaceMemberRepository.findByIdAndWorkspaceId(memberId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Workspace member was not found"));

        if (target.getRole() == WorkspaceRole.OWNER) {
            throw new ForbiddenException(
                    "CANNOT_REMOVE_OWNER",
                    "Workspace owner cannot be removed"
            );
        }

        workspaceMemberRepository.delete(target);
    }

    private String resolveUniqueSlug(String requestedSlug, String workspaceName) {
        String baseSlug;
        if (requestedSlug != null && !requestedSlug.isBlank()) {
            baseSlug = requestedSlug.trim().toLowerCase(Locale.ROOT);
            if (workspaceRepository.existsBySlug(baseSlug)) {
                throw new ConflictException("WORKSPACE_SLUG_TAKEN", "Workspace slug is already in use");
            }
            return baseSlug;
        }

        String sanitized = workspaceName.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (sanitized.isBlank()) {
            sanitized = "workspace";
        }
        if (sanitized.length() > 110) {
            sanitized = sanitized.substring(0, 110);
        }

        String candidate = sanitized;
        while (workspaceRepository.existsBySlug(candidate)) {
            candidate = sanitized + "-" + UUID.randomUUID().toString().substring(0, 6);
        }
        return candidate;
    }
}
