package com.evidara.auth;

import com.evidara.entity.User;
import com.evidara.repository.EmailVerificationTokenRepository;
import com.evidara.repository.PasswordResetTokenRepository;
import com.evidara.repository.RefreshTokenRepository;
import com.evidara.repository.UserRepository;
import com.evidara.service.mail.EmailDeliveryService;
import jakarta.servlet.http.Cookie;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private EmailVerificationTokenRepository verificationTokenRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @MockitoBean
    private EmailDeliveryService emailDeliveryService;

    @BeforeEach
    void setUp() {
        passwordResetTokenRepository.deleteAll();
        verificationTokenRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();

        when(emailDeliveryService.sendEmailVerification(anyString(), anyString(), anyString()))
                .thenReturn(new EmailDeliveryService.EmailDispatchResult(false, "disabled", "deferred"));
        when(emailDeliveryService.sendPasswordReset(anyString(), anyString(), anyString()))
                .thenReturn(new EmailDeliveryService.EmailDispatchResult(false, "disabled", "deferred"));
    }

    @Test
    void registersUserHashesPasswordAndRejectsDuplicateEmail() throws Exception {
        String registerPayload = """
                {
                  "fullName": "Dr. Marie Curie",
                  "email": "  Marie.Curie@Evidara.org ",
                  "password": "StrongPassword123!"
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.user.email").value("marie.curie@evidara.org"))
                .andExpect(jsonPath("$.data.user.passwordHash").doesNotExist())
                .andReturn();

        Cookie refreshCookie = result.getResponse().getCookie("evidara_refresh_token");
        assertThat(refreshCookie).isNotNull();
        assertThat(refreshCookie.isHttpOnly()).isTrue();
        assertThat(refreshCookie.getValue()).isNotBlank();

        User saved = userRepository.findByEmailIgnoreCase("marie.curie@evidara.org").orElseThrow();
        assertThat(saved.getPasswordHash()).startsWith("$2");
        assertThat(saved.getPasswordHash()).isNotEqualTo("StrongPassword123!");

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Duplicate User",
                                  "email": "MARIE.CURIE@evidara.org",
                                  "password": "AnotherPassword123!"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error.code").value("EMAIL_ALREADY_REGISTERED"));
    }

    @Test
    void loginRejectsInvalidPasswordAndIssuesTokenOnValidCredentials() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Dr. Rosalind Franklin",
                                  "email": "rosalind@evidara.org",
                                  "password": "CrystalStructure99!"
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "rosalind@evidara.org",
                                  "password": "WrongPassword!"
                                }
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "rosalind@evidara.org",
                                  "password": "CrystalStructure99!"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn();

        String accessToken = extractAccessToken(loginResult);
        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("rosalind@evidara.org"));

        mockMvc.perform(patch("/api/v1/users/me")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "fullName": "Prof. Rosalind Franklin" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Prof. Rosalind Franklin"));
    }

    @Test
    void protectedEndpointRejectsUnauthenticatedAndInvalidJwt() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));

        mockMvc.perform(get("/api/v1/workspaces")
                        .header("Authorization", "Bearer not-a-valid-jwt"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refreshesRotatesTokenDetectsReuseAndRevokesOnLogout() throws Exception {
        MvcResult registerResult = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Dr. Alan Turing",
                                  "email": "turing@evidara.org",
                                  "password": "EnigmaBreaker2026!"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();

        Cookie initialCookie = registerResult.getResponse().getCookie("evidara_refresh_token");
        assertThat(initialCookie).isNotNull();

        MvcResult refreshResult = mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(initialCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn();

        Cookie rotatedCookie = refreshResult.getResponse().getCookie("evidara_refresh_token");
        assertThat(rotatedCookie).isNotNull();
        assertThat(rotatedCookie.getValue()).isNotEqualTo(initialCookie.getValue());

        // Reusing already rotated token triggers family revocation
        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(initialCookie))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(rotatedCookie))
                .andExpect(status().isUnauthorized());

        // Fresh login then logout revokes cookie
        MvcResult login2 = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "turing@evidara.org",
                                  "password": "EnigmaBreaker2026!"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();

        Cookie activeCookie = login2.getResponse().getCookie("evidara_refresh_token");
        assertThat(activeCookie).isNotNull();

        MvcResult logoutRes = mockMvc.perform(post("/api/v1/auth/logout")
                        .cookie(activeCookie))
                .andExpect(status().isOk())
                .andReturn();

        Cookie cleared = logoutRes.getResponse().getCookie("evidara_refresh_token");
        assertThat(cleared).isNotNull();
        assertThat(cleared.getMaxAge()).isZero();

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(activeCookie))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void verifiesEmailAndCompletesPasswordResetWorkflow() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Dr. Emmy Noether",
                                  "email": "noether@evidara.org",
                                  "password": "SymmetryRule123!"
                                }
                                """))
                .andExpect(status().isCreated());

        ArgumentCaptor<String> verifyUrlCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailDeliveryService, atLeastOnce())
                .sendEmailVerification(anyString(), anyString(), verifyUrlCaptor.capture());

        String verifyToken = extractTokenQueryParam(verifyUrlCaptor.getValue());
        mockMvc.perform(post("/api/v1/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + verifyToken + "\"}"))
                .andExpect(status().isOk());

        User verifiedUser = userRepository.findByEmailIgnoreCase("noether@evidara.org").orElseThrow();
        assertThat(verifiedUser.isEmailVerified()).isTrue();

        // Unknown email still gets anti-enumeration 200
        mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nobody@evidara.org\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"noether@evidara.org\"}"))
                .andExpect(status().isOk());

        ArgumentCaptor<String> resetUrlCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailDeliveryService, atLeastOnce())
                .sendPasswordReset(anyString(), anyString(), resetUrlCaptor.capture());
        String resetToken = extractTokenQueryParam(resetUrlCaptor.getValue());

        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + resetToken + "\",\"newPassword\":\"UpdatedSymmetry99!\"}"))
                .andExpect(status().isOk());

        // Reset token cannot be reused
        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + resetToken + "\",\"newPassword\":\"AnotherPass99!\"}"))
                .andExpect(status().isConflict());

        // Old password fails, new password succeeds
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"noether@evidara.org\",\"password\":\"SymmetryRule123!\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"noether@evidara.org\",\"password\":\"UpdatedSymmetry99!\"}"))
                .andExpect(status().isOk());
    }

    private String extractAccessToken(MvcResult result) throws Exception {
        JsonNode root = jsonMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("accessToken").asText();
    }

    private String extractTokenQueryParam(String url) {
        int idx = url.indexOf("token=");
        assertThat(idx).isGreaterThan(-1);
        return url.substring(idx + "token=".length());
    }
}
