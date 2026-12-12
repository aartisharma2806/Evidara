# Evidara — Phase 2 Implementation Plan
## Authentication & Multi-Tenant Workspace Management

**Date:** 2026-12-12  
**Status:** Revised Security & Architecture Plan (Pending Developer Approval — No Code or Migration Changes Applied)

---

## 1. Existing Architecture Assessment

Inspection of the Evidara repository confirms a three-tier modular foundation established in Phase 1:

- **Frontend (`frontend/`):** React 19 + TypeScript + Vite 6 + Tailwind CSS + React Router 7 + Axios (`backendClient`, `nlpClient`) + Lucide icons, tested with Vitest and Testing Library.
- **Primary Backend (`backend/`):** Java 25 (`JDK 25.0.1`) + Spring Boot `4.2.0` + Maven Wrapper (`3.3.4` / Maven `3.9.9`) using Spring Web MVC, Spring Data JPA, Flyway (`flyway-database-postgresql`), Spring Security, Bean Validation, Spring Boot Actuator, and SpringDoc OpenAPI `3.2.1` (with Jackson 3 `tools.jackson.*`).
- **NLP Service (`nlp-service/`):** Python `3.12.10` + FastAPI + Uvicorn + Pydantic + `PyMuPDF <1.27.0` + Pytest, exposing `/health`, `/info`, and `/api/v1/info`. Authentication, user accounts, and workspace persistence belong exclusively in Java (`backend/`), never in Python.
- **Database (`evidara_db`):** Local PostgreSQL `19.0` running on `localhost:5432` (with optional Docker Compose `pgvector/pgvector:pg19` mapped to `5433`). Flyway `V1__create_system_metadata.sql` defines `system_metadata`.
- **Environment & Secrets Handling:**
  - `backend/src/main/resources/application.yml` uses `spring.config.import` (`optional:file:.env[.properties]`, `optional:file:../.env[.properties]`) to load environment variables from `.env` without exposing secrets in source control.
  - `.gitignore` excludes `.env` and `.env.*` (while keeping `.env.example` tracked).
- **Phase 1 Contracts & Conventions (Strictly Preserved):**
  - Backend responses use `ApiResponse<T>(success, data, error, timestamp)` and centralized exceptions map through `GlobalExceptionHandler` (`@RestControllerAdvice`) to `ApiError(code, message, details, path, timestamp)`.
  - All Phase 1 public health/info endpoints, `V1__create_system_metadata.sql`, diagnostics telemetry, and the existing Evidara landing-page design remain unchanged.

---

## 2. Current Implementation Status & Git State

### 2.1 Git Working Tree Inspection
- `git status -s` shows an initial repository with **no commits yet** on branch `master`, and all project directories untracked (`?? .env.example`, `?? .gitignore`, `?? README.md`, `?? backend/`, `?? docs/`, `?? frontend/`, `?? infrastructure/`, `?? nlp-service/`).
- `.env` exists locally (ignored by `.gitignore`; contents never read or printed).
- **Phase 1 Baseline:** Verified in [PHASE_1_IMPLEMENTATION_REPORT.md](PHASE_1_IMPLEMENTATION_REPORT.md) (`/api/v1/health`, `/api/health`, `/api/v1/info`, `/api/info`, `/actuator/health`, Python `/health`, React shell).

### 2.2 Uncommitted Draft Artifacts & Required Reconciliation Upon Approval
- Prior work in this session created uncommitted Phase 2 draft modules and `V2__create_auth_and_workspace_tables.sql` on disk (`backend/`, `frontend/`, `backend/pom.xml` with `spring-boot-starter-security-oauth2-resource-server`).
- `V2__create_auth_and_workspace_tables.sql` has **not** been executed against live PostgreSQL 19 (`evidara_db`), and `.env` requires `JWT_SECRET` before running the backend with Phase 2 security enabled.
- **Draft-to-Plan Deltas to Reconcile After Approval (Nothing Modified Yet):**
  1. `V2__create_auth_and_workspace_tables.sql` must be updated before execution to enforce case-insensitive email uniqueness (`LOWER(email)`) and a partial unique index enforcing **exactly one `OWNER` per workspace**.
  2. Backend auth/workspace services must add strict `Origin` validation for refresh/logout cookies, explicit `email_verified` action gating, invitation email/status/expiry hardening, `transfer-ownership`, and reverse-proxy-safe IP resolution.
  3. Any earlier frontend draft changes to the Evidara landing page must be reconciled/restored so the **existing Evidara landing-page design is preserved without redesign**, while integrating Phase 2 authentication, protected routes, workspace switching, and settings into the application shell.

---

## 3. Proposed Database Schema (Flyway `V2__create_auth_and_workspace_tables.sql`)

`V1__create_system_metadata.sql` must never be modified. All Phase 2 tables live in `V2__create_auth_and_workspace_tables.sql` using UUID primary keys and `TIMESTAMPTZ` timestamps:

1. **`users`**
   - `id UUID PRIMARY KEY`
   - `full_name VARCHAR(120) NOT NULL`
   - `email VARCHAR(255) NOT NULL`
   - `password_hash VARCHAR(255) NOT NULL`
   - `account_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE'` (`CHECK (account_status IN ('ACTIVE', 'SUSPENDED', 'LOCKED'))`)
   - `email_verified BOOLEAN NOT NULL DEFAULT FALSE`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - **Database-Level Case-Insensitive Email Uniqueness & Normalization:**
     - `CONSTRAINT chk_users_email_normalized CHECK (email = LOWER(TRIM(email)))`
     - `CREATE UNIQUE INDEX uq_users_email_lower ON users (LOWER(email));`
     - Service layer also normalizes inputs via `.trim().toLowerCase(Locale.ROOT)` before lookup or persistence.

2. **`workspaces`**
   - `id UUID PRIMARY KEY`
   - `name VARCHAR(120) NOT NULL`
   - `slug VARCHAR(160) NOT NULL` (`CONSTRAINT uq_workspaces_slug UNIQUE`)
   - `description VARCHAR(1000)`
   - `created_by UUID NOT NULL REFERENCES users(id)`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Index: `idx_workspaces_created_by(created_by)`

3. **`workspace_members`**
   - `id UUID PRIMARY KEY`
   - `workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`
   - `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   - `role VARCHAR(20) NOT NULL` (`CHECK (role IN ('OWNER', 'ADMIN', 'MEMBER'))`)
   - `joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - **Unique Membership Constraint:** `CONSTRAINT uq_workspace_members_workspace_user UNIQUE (workspace_id, user_id)` (one membership row per user per workspace)
   - **Single-Owner Database Invariant:**
     - `CREATE UNIQUE INDEX uq_workspace_members_single_owner ON workspace_members (workspace_id) WHERE role = 'OWNER';`
     - Guarantees at the PostgreSQL level that at most one `OWNER` can exist per workspace even under concurrent transactions; application logic enforces that a workspace always retains at least one `OWNER`.
   - Indexes: `idx_workspace_members_workspace_id`, `idx_workspace_members_user_id`

4. **`workspace_invitations`**
   - `id UUID PRIMARY KEY`
   - `workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`
   - `email VARCHAR(255) NOT NULL` (`CONSTRAINT chk_workspace_invitations_email_normalized CHECK (email = LOWER(TRIM(email)))`)
   - `invited_by UUID NOT NULL REFERENCES users(id)`
   - `role VARCHAR(20) NOT NULL` (`CHECK (role IN ('ADMIN', 'MEMBER'))` — invitations can never directly grant `OWNER`)
   - `token_hash VARCHAR(128) NOT NULL` (`CONSTRAINT uq_workspace_invitations_token_hash UNIQUE`)
   - `status VARCHAR(20) NOT NULL DEFAULT 'PENDING'` (`CHECK (status IN ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED'))`)
   - `expires_at TIMESTAMPTZ NOT NULL`
   - `accepted_at TIMESTAMPTZ`, `revoked_at TIMESTAMPTZ`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Partial Unique Index: `CREATE UNIQUE INDEX uq_workspace_invitations_pending_email ON workspace_invitations (workspace_id, LOWER(email)) WHERE status = 'PENDING';` (prevents duplicate active pending invites for the same email in one workspace)
   - Indexes: `idx_workspace_invitations_workspace_status`, `idx_workspace_invitations_email_status`

5. **`refresh_tokens`**
   - `id UUID PRIMARY KEY`
   - `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   - `token_hash VARCHAR(128) NOT NULL` (`CONSTRAINT uq_refresh_tokens_token_hash UNIQUE`)
   - `token_family UUID NOT NULL`
   - `replaced_by_token_id UUID REFERENCES refresh_tokens(id) ON DELETE SET NULL`
   - `expires_at TIMESTAMPTZ NOT NULL`, `revoked_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Indexes: `idx_refresh_tokens_user_id`, `idx_refresh_tokens_family`

6. **`email_verification_tokens` & `password_reset_tokens`**
   - `id UUID PRIMARY KEY`, `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `token_hash VARCHAR(128) NOT NULL UNIQUE`, `expires_at TIMESTAMPTZ NOT NULL`, `used_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`.

> **Multi-Tenant Readiness:** Future Phase 3+ research tables (`papers`, `claims`, `passages`, `comparisons`, `research_gaps`) will reference `workspaces(id) ON DELETE CASCADE` so all scientific data remains strictly isolated by workspace.

---

## 4. Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ WORKSPACES : creates
    USERS ||--o{ WORKSPACE_MEMBERS : holds
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : has
    WORKSPACES ||--o{ WORKSPACE_INVITATIONS : issues
    USERS ||--o{ WORKSPACE_INVITATIONS : sends
    USERS ||--o{ REFRESH_TOKENS : owns
    USERS ||--o{ EMAIL_VERIFICATION_TOKENS : verifies_via
    USERS ||--o{ PASSWORD_RESET_TOKENS : resets_via
```

- One `User` can belong to zero or more `Workspaces` via `WorkspaceMember` (at most one role per workspace).
- One `Workspace` has **exactly one `OWNER`** (`uq_workspace_members_single_owner`) alongside zero or more `ADMIN`/`MEMBER` entries, and zero or more `WorkspaceInvitation` records.

---

## 5. Authentication & Verification Flow

### 5.1 Core Auth Lifecycle
1. **Registration (`POST /api/v1/auth/register`):**
   - Trim & lowercase `email`; case-insensitive duplicate check enforced at both service layer and DB (`uq_users_email_lower`) returning `409 EMAIL_ALREADY_REGISTERED`.
   - Hash password with `BCryptPasswordEncoder` (strength >= 10).
   - Persist `User` (`emailVerified = false`), generate single-use hashed `EmailVerificationToken`, dispatch via `EmailDeliveryService`, issue short-lived JWT access token + `HttpOnly` refresh cookie (`201 Created`).
2. **Login (`POST /api/v1/auth/login`):**
   - Normalize `email`, verify BCrypt hash and `accountStatus == ACTIVE`; always return generic `401 INVALID_CREDENTIALS` on unknown email or wrong password to prevent account enumeration.
   - Issue short-lived JWT access token + `HttpOnly` refresh cookie (`200 OK`).
3. **Password Reset (`forgot-password` / `reset-password`):**
   - `forgot-password` generates a hashed `PasswordResetToken` if an active user exists and dispatches via `EmailDeliveryService`, returning a generic `200 OK` message regardless of whether the email exists.
   - `reset-password` validates token hash, unused state (`used_at IS NULL`), and `expires_at > NOW()`; updates BCrypt `password_hash`; marks token used; revokes all active `refresh_tokens` for that user.
4. **Email Verification (`verify-email` / `resend-verification`):**
   - `verify-email` validates token hash, unused state, and expiry, marks token used, and sets `email_verified = true` (subsequent JWT refresh reflects `email_verified = true`).
   - `resend-verification` returns a generic `200 OK` anti-enumeration response.
5. **Logout (`POST /api/v1/auth/logout`):**
   - Passes strict cookie `Origin` check, revokes the presented refresh token in `refresh_tokens`, and clears the refresh cookie (`Max-Age=0`).

### 5.2 Pre-Verification Access Policy (`email_verified = false`)
Unverified users can sign in to view verification prompts and manage their account verification, but high-trust multi-tenant workspace mutations are blocked until verification succeeds:

| Action / Endpoint Group | Unverified (`email_verified = false`) | Verified (`email_verified = true`) | Error Code When Blocked |
| --- | --- | --- | --- |
| Phase 1 Public System Endpoints (`/health`, `/info`, `/actuator/health`) | Allowed | Allowed | — |
| Login, Refresh, Logout | Allowed | Allowed | — |
| `verify-email`, `resend-verification` | Allowed | Allowed | — |
| `forgot-password`, `reset-password`, `change-password` | Allowed | Allowed | — |
| Read/Update own basic profile (`GET /auth/me`, `GET/PATCH /users/me`) | Allowed | Allowed | — |
| List/read already-joined workspaces (`GET /workspaces`, `GET /workspaces/{id}`) | Allowed (read-only) | Allowed | — |
| Create workspace (`POST /workspaces`) | **Blocked** | Allowed | `403 EMAIL_VERIFICATION_REQUIRED` |
| Update or delete workspace (`PATCH/DELETE /workspaces/{id}`) | **Blocked** | Allowed (role-gated) | `403 EMAIL_VERIFICATION_REQUIRED` |
| Create/revoke invitations, manage members, transfer ownership | **Blocked** | Allowed (role-gated) | `403 EMAIL_VERIFICATION_REQUIRED` |
| Accept workspace invitation (`POST /invitations/accept`) | **Blocked** | Allowed (email-matched) | `403 EMAIL_VERIFICATION_REQUIRED` |

Blocking `POST /workspaces` and `POST /invitations/accept` until `email_verified = true` ensures an unverified account cannot claim an invited email address or spam multi-tenant workspace creation before proving mailbox ownership.

---

## 6. JWT, Refresh-Token & Cookie CSRF Strategy

### 6.1 Access Token (JWT)
- Signed with **HS256** via Spring Security `NimbusJwtEncoder` / `NimbusJwtDecoder` using `JWT_SECRET` from environment variables (startup fails if `< 32` bytes; never hardcoded or committed).
- Short TTL (`900s` default via `JWT_ACCESS_TOKEN_TTL_SECONDS`).
- Claims: `iss` (`evidara-backend`), `sub` (user UUID), `jti`, `iat`, `exp`, `email`, `name`, `email_verified`, `token_type="access"`.
- Validated per request by `JwtAuthenticationFilter` (signature, issuer, `token_type`, expiration, and active user check against `users` table so newly verified status, suspension, or lockouts take effect promptly).

### 6.2 Refresh Token Rotation & Reuse Detection
- Opaque 32-byte `SecureRandom` token stored only as SHA-256 hex digest (`TokenHashUtil.sha256Hex`) in `refresh_tokens`.
- Delivered solely via `HttpOnly` cookie (`evidara_refresh_token`, `SameSite=Lax`, `Path=/api/v1/auth`, `Secure=${AUTH_COOKIE_SECURE:false}` locally and `true` in production HTTPS); never persisted to `localStorage` or returned in JSON bodies.
- `POST /api/v1/auth/refresh` revokes the current token, issues a replacement in the same `token_family`, and records `replaced_by_token_id`.
- **Reuse Detection:** Presenting an already-revoked refresh token immediately revokes all active tokens sharing `token_family`, clears the cookie, and returns `401 UNAUTHORIZED`.

### 6.3 CSRF Protection for Cookie-Bearing Endpoints
- Bearer-authenticated API routes ignore cookies and are inherently immune to CSRF.
- Endpoints that read the `evidara_refresh_token` cookie (`POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`) are protected by a dedicated **Strict Origin Validation Filter (`CookieCsrfOriginFilter`)** alongside `SameSite=Lax`:
  1. Extract the request `Origin` header (or parse `scheme://host[:port]` from `Referer` strictly as a fallback when `Origin` is absent).
  2. Compare strictly against the normalized entries of `CORS_ALLOWED_ORIGINS` (e.g., `http://localhost:5173` in local dev, explicit HTTPS origin(s) in production; wildcard `*` is forbidden).
  3. **Fail Closed:** Missing `Origin`/`Referer` or any origin not present in `CORS_ALLOWED_ORIGINS` is rejected with `403 FORBIDDEN` (`CSRF_ORIGIN_MISMATCH`) before reaching controller or token-rotation logic.
  4. When deployed on a custom cross-site domain topology where `SameSite=Lax` cannot be tightened to `Strict`, optionally pair this filter with a `SameSite=Lax` readable CSRF cookie + `X-XSRF-TOKEN` header match for defense in depth.

---

## 7. Workspace Authorization, Ownership & Invitation Design

### 7.1 Service-Layer Role Matrix
Authorization is enforced inside **service classes** (`WorkspaceAuthorizationService`), never by trusting frontend workspace headers or URL IDs alone. Every operation resolves `(workspaceId, currentUserId)` from `workspace_members` using `SecurityUtils.requireCurrentUserId()`:

| Role | Workspace Read / Members List | Update Workspace Settings | Invite / Manage `ADMIN` & `MEMBER` | Modify / Remove `OWNER` | Transfer Ownership | Delete Workspace |
| --- | --- | --- | --- | --- | --- | --- |
| `OWNER` | Allowed | Allowed (verified email) | Allowed (verified email) | Protected (`409` direct demotion/removal) | **Allowed** (verified + password confirm) | Allowed (verified email) |
| `ADMIN` | Allowed | Allowed (verified email) | Allowed (verified email; cannot assign `OWNER`) | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) |
| `MEMBER` | Allowed | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) |
| Non-Member | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) | Forbidden (`403`) |

### 7.2 Safe Workspace Ownership Transfer & Single-Owner Invariant
- **Invariant:** A workspace must always have **exactly one `OWNER`**, enforced structurally via `uq_workspace_members_single_owner` in PostgreSQL and via locking at the service layer.
- Direct role update (`PATCH .../members/{memberId}`) or removal (`DELETE .../members/{memberId}`) targeting the `OWNER` or attempting to set `role = OWNER` is always rejected (`403`/`409`).
- **Ownership Transfer Endpoint (`POST /api/v1/workspaces/{workspaceId}/transfer-ownership`):**
  1. Caller must be authenticated, have `email_verified = true`, currently hold `OWNER` in `workspaceId`, and confirm their `currentPassword` against `users.password_hash`.
  2. Target member must already belong to `workspaceId` (`WorkspaceMember` role `ADMIN` or `MEMBER`, not already `OWNER`) with `accountStatus == ACTIVE` and `emailVerified == true`.
  3. Inside a single `@Transactional` method holding pessimistic row locks on the workspace/membership records:
     - Step A: Demote current `OWNER` -> `ADMIN` and flush to PostgreSQL (keeping the partial unique index free).
     - Step B: Promote target member -> `OWNER` and flush.
     - Atomic rollback applies if either step fails, guaranteeing zero windows with zero or two owners.

### 7.3 Invitation Acceptance Validation Rules
`POST /api/v1/invitations/accept` **must** enforce all checks in order inside a transaction holding a `FOR UPDATE` row lock on the invitation:
1. **Authentication & Verification:** User must be authenticated with `email_verified == true` (`403 EMAIL_VERIFICATION_REQUIRED` if unverified).
2. **Token Validation:** Compute SHA-256 hex digest of submitted token and query `workspace_invitations.token_hash`; missing token -> reject (`404 INVITATION_NOT_FOUND` / `400 INVALID_INVITATION_TOKEN`).
3. **Status Validation:**
   - `ACCEPTED` -> reject (`409 INVITATION_ALREADY_ACCEPTED`, cannot be accepted twice).
   - `REVOKED` -> reject (`410 INVITATION_REVOKED`).
   - `EXPIRED` -> reject (`410 INVITATION_EXPIRED`).
   - Only `PENDING` continues.
4. **Expiration Validation:** If `expires_at <= NOW()`, update status to `EXPIRED` and reject (`410 INVITATION_EXPIRED`).
5. **Email Match Validation:** Compare normalized `LOWER(TRIM(authenticatedUser.email))` against normalized `LOWER(TRIM(invitation.email))`. Mismatch -> reject (`403 INVITATION_EMAIL_MISMATCH`).
6. **Membership Uniqueness Validation:** Verify no existing `(workspace_id, currentUserId)` row exists in `workspace_members` (`409 ALREADY_WORKSPACE_MEMBER` if already joined).
7. **Atomic Completion:** Update invitation `status = ACCEPTED`, `accepted_at = NOW()`, and insert `WorkspaceMember` with `invitation.role` (`ADMIN` or `MEMBER`, never `OWNER`).

---

## 8. API Endpoint Specifications

All endpoints return the standard `ApiResponse<T>` (`success`, `data`, `error`, `timestamp`) envelope and document OpenAPI schemas without breaking any Phase 1 contracts.

- **Public Phase 1 System Endpoints (Preserved Unchanged):**
  - Backend: `GET /api/v1/health`, `GET /api/health`, `GET /api/v1/info`, `GET /api/info`, `GET /actuator/health`, `GET /v3/api-docs/**`, `GET /swagger-ui/**`
  - NLP Service: `GET /health`, `GET /info`, `GET /api/v1/info`
- **Auth Endpoints (`/api/v1/auth`):**
  - `POST /register`, `POST /login` (public, rate-limited)
  - `POST /refresh`, `POST /logout` (cookie-based, rate-limited, strict `Origin` check)
  - `GET /me`, `POST /change-password` (authenticated)
  - `POST /forgot-password`, `POST /reset-password`, `POST /verify-email`, `POST /resend-verification` (rate-limited)
- **User Endpoints (`/api/v1/users`):**
  - `GET /me`, `PATCH /me` (authenticated)
- **Workspace Endpoints (`/api/v1/workspaces`, authenticated):**
  - `POST /` (verified email required; creator becomes `OWNER`)
  - `GET /`, `GET /{workspaceId}` (member read access)
  - `PATCH /{workspaceId}` (`OWNER`/`ADMIN` + verified email)
  - `DELETE /{workspaceId}` (`OWNER` + verified email)
  - `POST /{workspaceId}/transfer-ownership` (`OWNER` + verified email + password confirmation)
  - `GET /{workspaceId}/members` (member read access)
  - `PATCH /{workspaceId}/members/{memberId}`, `DELETE /{workspaceId}/members/{memberId}` (`OWNER`/`ADMIN` + verified email; `OWNER` target forbidden)
  - `POST /{workspaceId}/invitations`, `GET /{workspaceId}/invitations` (`OWNER`/`ADMIN` + verified email; read list allowed for `OWNER`/`ADMIN`)
- **Invitation Endpoints (`/api/v1/invitations`, authenticated):**
  - `POST /accept` (verified email + token + status + expiry + authenticated email match)
  - `POST /{invitationId}/revoke` (`OWNER`/`ADMIN` + verified email)

---

## 9. Frontend Implementation Plan (Preserving Existing Landing Page & Phase 1 Functionality)

- **Design & Page Preservation Constraints:**
  - **Do NOT redesign the existing Evidara landing page (`/`, `/landing`).** Preserve its established visual design, typography, layout, and messaging cleanly.
  - **Preserve existing Phase 1 functionality:** All existing research navigation routes, diagnostics status checks (`/api/v1/health`, NLP `/health`), empty/demo disclosures, and layouts remain intact alongside Phase 2 controls.
- **State & Token Handling:**
  - `AuthContext` manages `user`, `workspaces`, `activeWorkspace`, `emailVerified`, and loading state via silent `POST /api/v1/auth/refresh` on mount.
  - Short-lived JWT access token is stored **in memory only** (never in `localStorage`), paired with Axios `withCredentials: true` and single-flight `401` refresh retry in `apiClient.ts`.
- **Routes to Implement / Integrate:**
  - Public: `/` & `/landing` (existing Evidara landing page preserved), `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`.
  - Protected (`ProtectedRoute`): `/dashboard`, existing Phase 1 workspace research routes (`/research`, `/library`, `/comparisons`, etc.), plus Phase 2 routes `/workspaces`, `/workspaces/create`, `/settings/profile`, `/settings/security`.
- **UI Components:**
  - `WorkspaceSelector` dropdown (replaces hardcoded workspace placeholder with live `activeWorkspace` switching; clearly displays email-verification reminder banner if `email_verified = false`).
  - `UserProfileMenu` dropdown with user name/email badge, workspace settings/profile/security links, and `Logout`.
  - Clear validation errors (`409`, `403`, `429`), loading spinners, and verification-required actionable messages (`Resend verification email`).

---

## 10. Security Considerations, Rate Limiting & Production Requirements

- **No Secret Leakage:** `JWT_SECRET` read strictly from `.env` / environment; password hashes, SHA-256 token hashes, and raw reset/verification/invitation tokens are never logged or returned in API responses (even in `MAIL_PROVIDER=disabled` local mode).
- **Rate-Limiting Behavior:**
  - `AuthRateLimitFilter` throttles high-risk `POST` endpoints (`/api/v1/auth/login`, `/register`, `/forgot-password`, `/reset-password`, `/resend-verification`, `/refresh`, and `/api/v1/invitations/accept`).
  - Returns HTTP `429 Too Many Requests` with `ApiResponse` (`ApiError.code = "RATE_LIMIT_EXCEEDED"`), `Retry-After` (seconds until window reset), and `X-RateLimit-Limit` / `X-RateLimit-Remaining` headers.
  - Pair per-IP limits (`RATE_LIMIT_AUTH_MAX_REQUESTS` / `RATE_LIMIT_AUTH_WINDOW_SECONDS`) with per-normalized-email progressive failure cooldowns on repeated invalid logins to defend against distributed credential stuffing without disclosing account existence.
- **Reverse-Proxy Considerations (`X-Forwarded-For` Spoofing Defense):**
  - Never blindly trust `X-Forwarded-For` or `Forwarded` headers from arbitrary clients (attackers can spoof headers to bypass IP rate limits and forge audit IP addresses).
  - Configure `server.forward-headers-strategy=framework` **only** together with an explicit trusted proxy allowlist (`TRUSTED_PROXY_CIDRS` mapped to `server.tomcat.remoteip.internal-proxies`). When requests do not originate from a trusted proxy CIDR, ignore forwarding headers and key rate limits strictly on `HttpServletRequest.getRemoteAddr()`.
- **Production Deployment Requirements:**
  - **Distributed Rate Limiting:** Single-JVM `ConcurrentHashMap` buckets do not coordinate across horizontal replicas; production clusters must switch the rate-limit store interface to a shared Redis backend (e.g., Bucket4j + Redis atomic scripts).
  - **Transport & Cookies:** Mandatory TLS edge termination, `AUTH_COOKIE_SECURE=true`, `SameSite=Lax` (or `Strict` when API and SPA share a site), HSTS response headers, and explicit `CORS_ALLOWED_ORIGINS` (HTTPS only, no `*`).
  - **Secrets & Key Rotation:** >=256-bit random `JWT_SECRET` supplied by a secrets manager/KMS with JWT `kid` support planned for zero-downtime secret rotation.
  - **Email & Data Lifecycle:** Real SMTP or transactional email API configured (`MAIL_PROVIDER=smtp`), `spring.jpa.hibernate.ddl-auto=validate`, and periodic cleanup of expired `refresh_tokens`, `email_verification_tokens`, `password_reset_tokens`, and stale `PENDING` invitations.

---

## 11. Testing Strategy

- **Backend (Java 25 + Spring Boot Test):**
  - Unit tests: `JwtServiceTest` (secret strength check, signing, tamper/expired token rejection), `AuthRateLimitFilterTest` (`429` + `Retry-After`, untrusted `X-Forwarded-For` spoof ignored).
  - Integration tests:
    - `AuthFlowIntegrationTest`: registration, **case-insensitive duplicate email rejection (`User@Example.com` vs `user@example.com`)**, login, invalid password (`401`), JWT validation, refresh rotation, token-family reuse revocation, strict cookie **`Origin` mismatch rejection (`403`)**, logout, email verification, password reset, and **pre-verification restrictions (`403 EMAIL_VERIFICATION_REQUIRED` on workspace creation/invitation actions while profile/resend/login remain allowed)**.
    - `WorkspaceIsolationAndRbacIntegrationTest`: cross-workspace isolation (`403`), multi-workspace membership, `OWNER`/`ADMIN`/`MEMBER` permissions, `OWNER` removal/demotion protection, **safe `transfer-ownership` (atomic swap, wrong password `403`, single-`OWNER` invariant)**, and **invitation acceptance validation** (token validation, revoked/expired/accepted rejection, **email mismatch `403`**, single-use enforcement).
    - Phase 1 regression tests: `SystemControllerTest`, `ActuatorAndExceptionIntegrationTest`, `DatabaseConnectivityCheckerTest`, `EvidaraApplicationTests`.
  - **PostgreSQL Parity Note:** H2 (`MODE=PostgreSQL`) tests verify JPA/security workflows, but **do not** prove PostgreSQL 19 functional/partial index execution (`LOWER(email)`, `WHERE role = 'OWNER'`). Live Flyway `V2` verification against PostgreSQL 19 (`evidara_db`) or Testcontainers PostgreSQL is required before signing off Phase 2.
- **Frontend (Vitest + Testing Library):**
  - Existing Phase 1 landing page & dashboard preservation checks, login/register form validation & API error handling tests, protected route redirect tests, verification-required UX state, workspace switching & logout tests, plus `tsc -b && vite build`.
- **Python NLP Regression:**
  - `pytest` suite confirming `/health`, `/info`, `/api/v1/info`, and CORS behavior remain unaffected.

---

## 12. Ordered Implementation Milestones

1. **Inspection, Corrections & Explicit Plan Approval** (`docs/PHASE_2_IMPLEMENTATION_PLAN.md`) — *Current checkpoint (Wait for approval)*
2. **Flyway `V2` Update & Domain Entities** (reconcile `V2` with `uq_users_email_lower`, `uq_workspace_members_single_owner`, email normalization checks, and partial pending-invite index)
3. **Spring Security, Cookie Origin Validation & Rate Limiting** (`JwtService`, `CookieCsrfOriginFilter`, reverse-proxy-safe `AuthRateLimitFilter`, `EmailDeliveryService`, pre-verification guards)
4. **Auth, Ownership Transfer & Hardened Invitation APIs** (`AuthController`, `UserController`, `WorkspaceController` including `transfer-ownership`, `InvitationController` strict acceptance rules)
5. **Backend Security, Isolation & Phase 1 Regression Tests**
6. **Frontend Auth, Workspace UI & Landing Page Preservation** (ensure existing landing page design is preserved intact while integrating auth/workspaces/settings)
7. **Live PostgreSQL 19 `V2` Migration Execution, Full Verification & `docs/PHASE_2_IMPLEMENTATION_REPORT.md`**

---

## 13. Risks and Dependencies

- **Uncommitted Draft Files on Disk:** Existing uncommitted draft files in `backend/` and `frontend/` must be audited and aligned with the updated invariants in this plan once approved, before executing `V2` against PostgreSQL 19.
- **Missing `JWT_SECRET` or `TRUSTED_PROXY_CIDRS` Configuration:** Backend startup requires `JWT_SECRET` (>= 32 bytes) in `.env`; production reverse-proxy deployments require explicit `TRUSTED_PROXY_CIDRS`.
- **PostgreSQL 19 vs. H2 DDL Differences:** Partial indexes (`WHERE role = 'OWNER'`) and functional indexes (`LOWER(email)`) behave specifically in PostgreSQL 19 and must be verified live against `evidara_db` after updating `V2`.
- **Unconfigured SMTP Provider & Offline Docker Daemon:** Verification/reset/invitation emails require configuring a real provider when moving past local `MAIL_PROVIDER=disabled`, and Testcontainers/containerized Postgres tests depend on Docker Desktop running.
