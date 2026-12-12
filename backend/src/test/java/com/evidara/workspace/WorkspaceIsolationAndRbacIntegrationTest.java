package com.evidara.workspace;

import com.evidara.entity.User;
import com.evidara.entity.Workspace;
import com.evidara.entity.WorkspaceInvitation;
import com.evidara.entity.WorkspaceRole;
import com.evidara.repository.EmailVerificationTokenRepository;
import com.evidara.repository.PasswordResetTokenRepository;
import com.evidara.repository.RefreshTokenRepository;
import com.evidara.repository.UserRepository;
import com.evidara.repository.WorkspaceInvitationRepository;
import com.evidara.repository.WorkspaceMemberRepository;
import com.evidara.repository.WorkspaceRepository;
import com.evidara.security.TokenHashUtil;
import com.evidara.service.mail.EmailDeliveryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WorkspaceIsolationAndRbacIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Autowired
    private WorkspaceInvitationRepository invitationRepository;

    @Autowired
    private WorkspaceMemberRepository memberRepository;

    @Autowired
    private WorkspaceRepository workspaceRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private EmailVerificationTokenRepository verificationTokenRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private EmailDeliveryService emailDeliveryService;

    @BeforeEach
    void setUp() {
        invitationRepository.deleteAll();
        memberRepository.deleteAll();
        workspaceRepository.deleteAll();
        passwordResetTokenRepository.deleteAll();
        verificationTokenRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();

        when(emailDeliveryService.sendEmailVerification(anyString(), anyString(), anyString()))
                .thenReturn(new EmailDeliveryService.EmailDispatchResult(false, "disabled", "deferred"));
        when(emailDeliveryService.sendWorkspaceInvitation(anyString(), anyString(), any(UUID.class), anyString(), anyString()))
                .thenReturn(new EmailDeliveryService.EmailDispatchResult(false, "disabled", "deferred"));
    }

    @Test
    void enforcesCrossWorkspaceIsolationAndAllowsMultipleWorkspacesPerUser() throws Exception {
        String ownerToken = registerAndGetToken("Owner One", "owner1@evidara.org");
        String outsiderToken = registerAndGetToken("Outsider Two", "outsider@evidara.org");

        String ws1Id = createWorkspace(ownerToken, "Genomics Evidence Group", "Cohort study analysis");
        String ws2Id = createWorkspace(ownerToken, "Cardiology Meta Review", "Trial methodology audit");

        // Owner belongs to multiple workspaces
        mockMvc.perform(get("/api/v1/workspaces")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].role").value("OWNER"));

        // Outsider cannot read or update Owner's workspace
        mockMvc.perform(get("/api/v1/workspaces/" + ws1Id)
                        .header("Authorization", "Bearer " + outsiderToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("WORKSPACE_ACCESS_DENIED"));

        mockMvc.perform(patch("/api/v1/workspaces/" + ws1Id)
                        .header("Authorization", "Bearer " + outsiderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Hijacked Name\",\"description\":\"Blocked\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("WORKSPACE_ACCESS_DENIED"));

        mockMvc.perform(delete("/api/v1/workspaces/" + ws2Id)
                        .header("Authorization", "Bearer " + outsiderToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void enforcesOwnerAdminMemberPermissionsAndOwnerProtection() throws Exception {
        String ownerToken = registerAndGetToken("Workspace Owner", "owner@evidara.org");
        String adminToken = registerAndGetToken("Workspace Admin", "admin@evidara.org");
        String memberToken = registerAndGetToken("Workspace Member", "member@evidara.org");

        String workspaceId = createWorkspace(ownerToken, "Oncology Trials", "Phase 2 RBAC validation");

        // Invite admin and member, then accept both
        String adminInviteToken = inviteUserAndCaptureToken(ownerToken, workspaceId, "admin@evidara.org", "ADMIN");
        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + adminInviteToken + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("ADMIN"));

        String memberInviteToken = inviteUserAndCaptureToken(ownerToken, workspaceId, "member@evidara.org", "MEMBER");
        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header("Authorization", "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + memberInviteToken + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("MEMBER"));

        // Fetch members to inspect IDs
        MvcResult membersRes = mockMvc.perform(get("/api/v1/workspaces/" + workspaceId + "/members")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(3))
                .andReturn();

        JsonNode members = jsonMapper.readTree(membersRes.getResponse().getContentAsString()).path("data");
        String ownerMemberId = findMemberIdByEmail(members, "owner@evidara.org");
        String memberRecordId = findMemberIdByEmail(members, "member@evidara.org");

        // MEMBER cannot invite or remove members or edit settings
        mockMvc.perform(post("/api/v1/workspaces/" + workspaceId + "/invitations")
                        .header("Authorization", "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"other@evidara.org\",\"role\":\"MEMBER\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("INSUFFICIENT_WORKSPACE_ROLE"));

        mockMvc.perform(delete("/api/v1/workspaces/" + workspaceId + "/members/" + ownerMemberId)
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/workspaces/" + workspaceId)
                        .header("Authorization", "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Blocked Rename\",\"description\":\"No access\"}"))
                .andExpect(status().isForbidden());

        // ADMIN can update workspace settings, but CANNOT demote or remove OWNER
        mockMvc.perform(patch("/api/v1/workspaces/" + workspaceId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Oncology Trials Updated\",\"description\":\"Updated by Admin\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Oncology Trials Updated"));

        mockMvc.perform(patch("/api/v1/workspaces/" + workspaceId + "/members/" + ownerMemberId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"MEMBER\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("CANNOT_MODIFY_OWNER"));

        mockMvc.perform(delete("/api/v1/workspaces/" + workspaceId + "/members/" + ownerMemberId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("CANNOT_REMOVE_OWNER"));

        // ADMIN cannot delete workspace (OWNER only)
        mockMvc.perform(delete("/api/v1/workspaces/" + workspaceId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("OWNER_ROLE_REQUIRED"));

        // ADMIN can remove MEMBER
        mockMvc.perform(delete("/api/v1/workspaces/" + workspaceId + "/members/" + memberRecordId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // Removed member immediately loses workspace access
        mockMvc.perform(get("/api/v1/workspaces/" + workspaceId)
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void enforcesInvitationLifecycleDoubleAcceptRevocationExpiryAndEmailMatch() throws Exception {
        String ownerToken = registerAndGetToken("Owner Inviter", "inviter@evidara.org");
        String inviteeToken = registerAndGetToken("Target Invitee", "invitee@evidara.org");
        String wrongUserToken = registerAndGetToken("Wrong User", "wronguser@evidara.org");

        String workspaceId = createWorkspace(ownerToken, "Invitation Audit", "Testing invitation edge cases");

        String validInviteToken = inviteUserAndCaptureToken(ownerToken, workspaceId, "invitee@evidara.org", "MEMBER");

        // Wrong user email cannot redeem invitee's invitation
        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header("Authorization", "Bearer " + wrongUserToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + validInviteToken + "\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("INVITATION_EMAIL_MISMATCH"));

        // Invitee accepts once -> succeeds
        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header("Authorization", "Bearer " + inviteeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + validInviteToken + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("MEMBER"));

        // Cannot accept the same invitation twice
        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header("Authorization", "Bearer " + inviteeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + validInviteToken + "\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.code").value("INVITATION_ALREADY_ACCEPTED"));

        // Create and revoke an invitation for wronguser@evidara.org
        String revokedToken = inviteUserAndCaptureToken(ownerToken, workspaceId, "wronguser@evidara.org", "MEMBER");
        MvcResult listInvites = mockMvc.perform(get("/api/v1/workspaces/" + workspaceId + "/invitations")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode invites = jsonMapper.readTree(listInvites.getResponse().getContentAsString()).path("data");
        String pendingInviteId = null;
        for (JsonNode item : invites) {
            if ("wronguser@evidara.org".equals(item.path("email").asText())
                    && "PENDING".equals(item.path("status").asText())) {
                pendingInviteId = item.path("id").asText();
            }
        }
        assertThat(pendingInviteId).isNotNull();

        mockMvc.perform(post("/api/v1/invitations/" + pendingInviteId + "/revoke")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REVOKED"));

        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header("Authorization", "Bearer " + wrongUserToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + revokedToken + "\"}"))
                .andExpect(status().isGone())
                .andExpect(jsonPath("$.error.code").value("INVITATION_REVOKED"));

        // Expired invitation is rejected
        Workspace ws = workspaceRepository.findById(UUID.fromString(workspaceId)).orElseThrow();
        User owner = userRepository.findByEmailIgnoreCase("inviter@evidara.org").orElseThrow();
        String rawExpiredToken = TokenHashUtil.generateOpaqueToken();
        invitationRepository.save(new WorkspaceInvitation(
                UUID.randomUUID(),
                ws,
                "wronguser@evidara.org",
                owner,
                WorkspaceRole.MEMBER,
                TokenHashUtil.sha256Hex(rawExpiredToken),
                Instant.now().minusSeconds(60)
        ));

        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header("Authorization", "Bearer " + wrongUserToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + rawExpiredToken + "\"}"))
                .andExpect(status().isGone())
                .andExpect(jsonPath("$.error.code").value("INVITATION_EXPIRED"));
    }

    private String registerAndGetToken(String fullName, String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"" + fullName + "\",\"email\":\"" + email + "\",\"password\":\"StrongPass123!\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        return jsonMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }

    private String createWorkspace(String accessToken, String name, String description) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/workspaces")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + name + "\",\"description\":\"" + description + "\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        return jsonMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("id").asText();
    }

    private String inviteUserAndCaptureToken(
            String accessToken,
            String workspaceId,
            String inviteeEmail,
            String role
    ) throws Exception {
        mockMvc.perform(post("/api/v1/workspaces/" + workspaceId + "/invitations")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + inviteeEmail + "\",\"role\":\"" + role + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.tokenHash").doesNotExist())
                .andExpect(jsonPath("$.data.token").doesNotExist());

        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailDeliveryService, atLeastOnce())
                .sendWorkspaceInvitation(anyString(), anyString(), any(UUID.class), anyString(), urlCaptor.capture());

        String url = urlCaptor.getValue();
        int idx = url.indexOf("inviteToken=");
        assertThat(idx).isGreaterThan(-1);
        return url.substring(idx + "inviteToken=".length());
    }

    private String findMemberIdByEmail(JsonNode members, String email) {
        for (JsonNode member : members) {
            if (email.equals(member.path("email").asText())) {
                return member.path("id").asText();
            }
        }
        throw new AssertionError("Member not found for email: " + email);
    }
}
