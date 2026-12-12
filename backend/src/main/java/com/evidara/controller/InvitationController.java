package com.evidara.controller;

import com.evidara.dto.ApiResponse;
import com.evidara.dto.workspace.AcceptInvitationRequest;
import com.evidara.dto.workspace.WorkspaceInvitationResponse;
import com.evidara.dto.workspace.WorkspaceResponse;
import com.evidara.security.SecurityUtils;
import com.evidara.service.WorkspaceInvitationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/invitations")
@Tag(name = "Invitations", description = "Workspace invitation acceptance and revocation")
public class InvitationController {

    private final WorkspaceInvitationService invitationService;

    public InvitationController(WorkspaceInvitationService invitationService) {
        this.invitationService = invitationService;
    }

    @PostMapping("/accept")
    @Operation(summary = "Accept a workspace invitation using a valid token")
    public ResponseEntity<ApiResponse<WorkspaceResponse>> acceptInvitation(
            @Valid @RequestBody AcceptInvitationRequest request
    ) {
        WorkspaceResponse workspace = invitationService.acceptInvitation(
                SecurityUtils.requireCurrentUserId(),
                request
        );
        return ResponseEntity.ok(ApiResponse.ok(workspace));
    }

    @PostMapping("/{invitationId}/revoke")
    @Operation(summary = "Revoke a pending workspace invitation (OWNER or ADMIN)")
    public ResponseEntity<ApiResponse<WorkspaceInvitationResponse>> revokeInvitation(
            @PathVariable UUID invitationId
    ) {
        WorkspaceInvitationResponse revoked = invitationService.revokeInvitation(
                invitationId,
                SecurityUtils.requireCurrentUserId()
        );
        return ResponseEntity.ok(ApiResponse.ok(revoked));
    }
}
