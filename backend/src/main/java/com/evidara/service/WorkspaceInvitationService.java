package com.evidara.service;

import com.evidara.config.AuthProperties;
import com.evidara.dto.workspace.AcceptInvitationRequest;
import com.evidara.dto.workspace.CreateInvitationRequest;
import com.evidara.dto.workspace.WorkspaceInvitationResponse;
import com.evidara.dto.workspace.WorkspaceResponse;
import com.evidara.entity.InvitationStatus;
import com.evidara.entity.User;
import com.evidara.entity.Workspace;
import com.evidara.entity.WorkspaceInvitation;
import com.evidara.entity.WorkspaceMember;
import com.evidara.entity.WorkspaceRole;
import com.evidara.exception.ConflictException;
import com.evidara.exception.EvidaraException;
import com.evidara.exception.ForbiddenException;
import com.evidara.exception.GoneException;
import com.evidara.exception.ResourceNotFoundException;
import com.evidara.repository.UserRepository;
import com.evidara.repository.WorkspaceInvitationRepository;
import com.evidara.repository.WorkspaceMemberRepository;
import com.evidara.security.TokenHashUtil;
import com.evidara.service.mail.EmailDeliveryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class WorkspaceInvitationService {

    private final WorkspaceInvitationRepository invitationRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final WorkspaceAuthorizationService authorizationService;
    private final EmailDeliveryService emailDeliveryService;
    private final AuthProperties authProperties;

    public WorkspaceInvitationService(
            WorkspaceInvitationRepository invitationRepository,
            WorkspaceMemberRepository memberRepository,
            UserRepository userRepository,
            WorkspaceAuthorizationService authorizationService,
            EmailDeliveryService emailDeliveryService,
            AuthProperties authProperties
    ) {
        this.invitationRepository = invitationRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.authorizationService = authorizationService;
        this.emailDeliveryService = emailDeliveryService;
        this.authProperties = authProperties;
    }

    @Transactional
    public WorkspaceInvitationResponse createInvitation(
            UUID workspaceId,
            UUID currentUserId,
            CreateInvitationRequest request
    ) {
        WorkspaceMember inviterMember = authorizationService.requireAdminOrOwner(workspaceId, currentUserId);
        if (request.role() == WorkspaceRole.OWNER) {
            throw new EvidaraException(
                    "INVALID_INVITATION_ROLE",
                    "Workspace invitations can only grant ADMIN or MEMBER roles"
            );
        }

        String normalizedEmail = User.normalizeEmail(request.email());
        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(existingUser -> {
            if (memberRepository.existsByWorkspaceIdAndUserId(workspaceId, existingUser.getId())) {
                throw new ConflictException(
                        "ALREADY_WORKSPACE_MEMBER",
                        "This user is already a member of the workspace"
                );
            }
        });

        Instant now = Instant.now();
        if (invitationRepository.existsByWorkspaceIdAndEmailAndStatusAndExpiresAtAfter(
                workspaceId, normalizedEmail, InvitationStatus.PENDING, now)) {
            throw new ConflictException(
                    "PENDING_INVITATION_EXISTS",
                    "An active invitation for this email already exists in this workspace"
            );
        }

        String rawToken = TokenHashUtil.generateOpaqueToken();
        Workspace workspace = inviterMember.getWorkspace();
        WorkspaceInvitation invitation = new WorkspaceInvitation(
                UUID.randomUUID(),
                workspace,
                normalizedEmail,
                inviterMember.getUser(),
                request.role(),
                TokenHashUtil.sha256Hex(rawToken),
                now.plusSeconds(authProperties.invitationTtlSeconds())
        );
        invitation = invitationRepository.save(invitation);

        String invitationUrl = authProperties.frontendBaseUrl() + "/workspaces?inviteToken=" + rawToken;
        emailDeliveryService.sendWorkspaceInvitation(
                normalizedEmail,
                workspace.getName(),
                workspace.getId(),
                request.role().name(),
                invitationUrl
        );

        return WorkspaceInvitationResponse.from(invitation, InvitationStatus.PENDING);
    }

    @Transactional(readOnly = true)
    public List<WorkspaceInvitationResponse> listInvitations(UUID workspaceId, UUID currentUserId) {
        authorizationService.requireAdminOrOwner(workspaceId, currentUserId);
        Instant now = Instant.now();
        return invitationRepository.findAllByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(invitation -> WorkspaceInvitationResponse.from(invitation, resolveEffectiveStatus(invitation, now)))
                .toList();
    }

    @Transactional(noRollbackFor = GoneException.class)
    public WorkspaceResponse acceptInvitation(UUID currentUserId, AcceptInvitationRequest request) {
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));

        String tokenHash = TokenHashUtil.sha256Hex(request.token());
        WorkspaceInvitation invitation = invitationRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation token is invalid"));

        Instant now = Instant.now();
        if (invitation.getStatus() == InvitationStatus.REVOKED) {
            throw new GoneException("INVITATION_REVOKED", "This invitation has been revoked");
        }
        if (invitation.getStatus() == InvitationStatus.ACCEPTED) {
            throw new ConflictException("INVITATION_ALREADY_ACCEPTED", "This invitation has already been accepted");
        }
        if (invitation.getStatus() == InvitationStatus.EXPIRED || !invitation.getExpiresAt().isAfter(now)) {
            if (invitation.getStatus() == InvitationStatus.PENDING) {
                invitation.setStatus(InvitationStatus.EXPIRED);
                invitationRepository.save(invitation);
            }
            throw new GoneException("INVITATION_EXPIRED", "This invitation has expired");
        }

        if (!currentUser.getEmail().equalsIgnoreCase(invitation.getEmail())) {
            throw new ForbiddenException(
                    "INVITATION_EMAIL_MISMATCH",
                    "This invitation was issued for a different email address"
            );
        }

        Workspace workspace = invitation.getWorkspace();
        if (memberRepository.existsByWorkspaceIdAndUserId(workspace.getId(), currentUser.getId())) {
            throw new ConflictException(
                    "ALREADY_WORKSPACE_MEMBER",
                    "You are already a member of this workspace"
            );
        }

        WorkspaceMember membership = new WorkspaceMember(
                UUID.randomUUID(),
                workspace,
                currentUser,
                invitation.getRole()
        );
        memberRepository.save(membership);

        invitation.setStatus(InvitationStatus.ACCEPTED);
        invitation.setAcceptedAt(now);
        invitationRepository.save(invitation);

        long memberCount = memberRepository.countByWorkspaceId(workspace.getId());
        return WorkspaceResponse.from(workspace, invitation.getRole(), memberCount);
    }

    @Transactional
    public WorkspaceInvitationResponse revokeInvitation(UUID invitationId, UUID currentUserId) {
        WorkspaceInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation was not found"));

        authorizationService.requireAdminOrOwner(invitation.getWorkspace().getId(), currentUserId);

        if (invitation.getStatus() == InvitationStatus.ACCEPTED) {
            throw new ConflictException("INVITATION_ALREADY_ACCEPTED", "Accepted invitations cannot be revoked");
        }
        if (invitation.getStatus() == InvitationStatus.REVOKED) {
            throw new ConflictException("INVITATION_ALREADY_REVOKED", "Invitation has already been revoked");
        }

        invitation.setStatus(InvitationStatus.REVOKED);
        invitation.setRevokedAt(Instant.now());
        invitation = invitationRepository.save(invitation);
        return WorkspaceInvitationResponse.from(invitation, InvitationStatus.REVOKED);
    }

    private InvitationStatus resolveEffectiveStatus(WorkspaceInvitation invitation, Instant now) {
        if (invitation.getStatus() == InvitationStatus.PENDING && !invitation.getExpiresAt().isAfter(now)) {
            return InvitationStatus.EXPIRED;
        }
        return invitation.getStatus();
    }
}
