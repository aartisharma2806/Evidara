package com.evidara.controller;

import com.evidara.dto.ApiResponse;
import com.evidara.dto.auth.MessageResponse;
import com.evidara.dto.workspace.CreateInvitationRequest;
import com.evidara.dto.workspace.CreateWorkspaceRequest;
import com.evidara.dto.workspace.UpdateMemberRoleRequest;
import com.evidara.dto.workspace.UpdateWorkspaceRequest;
import com.evidara.dto.workspace.WorkspaceInvitationResponse;
import com.evidara.dto.workspace.WorkspaceMemberResponse;
import com.evidara.dto.workspace.WorkspaceResponse;
import com.evidara.security.SecurityUtils;
import com.evidara.service.WorkspaceInvitationService;
import com.evidara.service.WorkspaceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/workspaces")
@Tag(name = "Workspaces", description = "Multi-tenant research workspaces, membership, and invitation management")
public class WorkspaceController {

    private final WorkspaceService workspaceService;
    private final WorkspaceInvitationService invitationService;

    public WorkspaceController(
            WorkspaceService workspaceService,
            WorkspaceInvitationService invitationService
    ) {
        this.workspaceService = workspaceService;
        this.invitationService = invitationService;
    }

    @PostMapping
    @Operation(summary = "Create a new workspace (creator becomes OWNER)")
    public ResponseEntity<ApiResponse<WorkspaceResponse>> createWorkspace(
            @Valid @RequestBody CreateWorkspaceRequest request
    ) {
        WorkspaceResponse created = workspaceService.createWorkspace(
                SecurityUtils.requireCurrentUserId(),
                request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(created));
    }

    @GetMapping
    @Operation(summary = "List workspaces the authenticated user belongs to")
    public ResponseEntity<ApiResponse<List<WorkspaceResponse>>> listWorkspaces() {
        List<WorkspaceResponse> workspaces = workspaceService.listUserWorkspaces(
                SecurityUtils.requireCurrentUserId()
        );
        return ResponseEntity.ok(ApiResponse.ok(workspaces));
    }

    @GetMapping("/{workspaceId}")
    @Operation(summary = "Get workspace details (requires membership)")
    public ResponseEntity<ApiResponse<WorkspaceResponse>> getWorkspace(
            @PathVariable UUID workspaceId
    ) {
        WorkspaceResponse workspace = workspaceService.getWorkspace(
                workspaceId,
                SecurityUtils.requireCurrentUserId()
        );
        return ResponseEntity.ok(ApiResponse.ok(workspace));
    }

    @PatchMapping("/{workspaceId}")
    @Operation(summary = "Update workspace details (OWNER or ADMIN)")
    public ResponseEntity<ApiResponse<WorkspaceResponse>> updateWorkspace(
            @PathVariable UUID workspaceId,
            @Valid @RequestBody UpdateWorkspaceRequest request
    ) {
        WorkspaceResponse updated = workspaceService.updateWorkspace(
                workspaceId,
                SecurityUtils.requireCurrentUserId(),
                request
        );
        return ResponseEntity.ok(ApiResponse.ok(updated));
    }

    @DeleteMapping("/{workspaceId}")
    @Operation(summary = "Delete workspace (OWNER only)")
    public ResponseEntity<ApiResponse<MessageResponse>> deleteWorkspace(
            @PathVariable UUID workspaceId
    ) {
        workspaceService.deleteWorkspace(workspaceId, SecurityUtils.requireCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse("Workspace deleted successfully")));
    }

    @GetMapping("/{workspaceId}/members")
    @Operation(summary = "List workspace members (requires membership)")
    public ResponseEntity<ApiResponse<List<WorkspaceMemberResponse>>> listMembers(
            @PathVariable UUID workspaceId
    ) {
        List<WorkspaceMemberResponse> members = workspaceService.listMembers(
                workspaceId,
                SecurityUtils.requireCurrentUserId()
        );
        return ResponseEntity.ok(ApiResponse.ok(members));
    }

    @PatchMapping("/{workspaceId}/members/{memberId}")
    @Operation(summary = "Update member role (OWNER or ADMIN; owner protected)")
    public ResponseEntity<ApiResponse<WorkspaceMemberResponse>> updateMemberRole(
            @PathVariable UUID workspaceId,
            @PathVariable UUID memberId,
            @Valid @RequestBody UpdateMemberRoleRequest request
    ) {
        WorkspaceMemberResponse updated = workspaceService.updateMemberRole(
                workspaceId,
                memberId,
                SecurityUtils.requireCurrentUserId(),
                request
        );
        return ResponseEntity.ok(ApiResponse.ok(updated));
    }

    @DeleteMapping("/{workspaceId}/members/{memberId}")
    @Operation(summary = "Remove member from workspace (OWNER or ADMIN; owner cannot be removed)")
    public ResponseEntity<ApiResponse<MessageResponse>> removeMember(
            @PathVariable UUID workspaceId,
            @PathVariable UUID memberId
    ) {
        workspaceService.removeMember(
                workspaceId,
                memberId,
                SecurityUtils.requireCurrentUserId()
        );
        return ResponseEntity.ok(ApiResponse.ok(new MessageResponse("Member removed successfully")));
    }

    @PostMapping("/{workspaceId}/invitations")
    @Operation(summary = "Create workspace invitation (OWNER or ADMIN)")
    public ResponseEntity<ApiResponse<WorkspaceInvitationResponse>> createInvitation(
            @PathVariable UUID workspaceId,
            @Valid @RequestBody CreateInvitationRequest request
    ) {
        WorkspaceInvitationResponse invitation = invitationService.createInvitation(
                workspaceId,
                SecurityUtils.requireCurrentUserId(),
                request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(invitation));
    }

    @GetMapping("/{workspaceId}/invitations")
    @Operation(summary = "List workspace invitations (OWNER or ADMIN)")
    public ResponseEntity<ApiResponse<List<WorkspaceInvitationResponse>>> listInvitations(
            @PathVariable UUID workspaceId
    ) {
        List<WorkspaceInvitationResponse> invitations = invitationService.listInvitations(
                workspaceId,
                SecurityUtils.requireCurrentUserId()
        );
        return ResponseEntity.ok(ApiResponse.ok(invitations));
    }
}
