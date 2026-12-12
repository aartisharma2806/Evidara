# Evidara — Phase 2 Implementation Report
## Authentication, Multi-Tenant Workspaces & Horizontal-Navbar UI Redesign

**Date:** 2026-12-12  
**Status:** Backend build/tests (22/22), Frontend build/tests (6/6), and Python regression tests (4/4) passing; live PostgreSQL 19 migration `V2` and browser visual verification require adding `JWT_SECRET` to `.env`, restarting the backend, and opening the app in a browser (with Chrome remote debugging enabled if automated DevTools inspection is desired).

---

## 1. Summary of Implemented Scope

### 1.1 Database Migrations (`V2__create_auth_and_workspace_tables.sql`)
Preserved `V1__create_system_metadata.sql` untouched and added `backend/src/main/resources/db/migration/V2__create_auth_and_workspace_tables.sql` creating:
- `users` (UUID PK, normalized unique `email`, BCrypt `password_hash`, `account_status`, `email_verified`, timestamps)
- `workspaces` (UUID PK, `name`, unique `slug`, `description`, `created_by -> users(id)`, timestamps)
- `workspace_members` (UUID PK, `workspace_id`, `user_id`, `role` in `OWNER | ADMIN | MEMBER`, unique `(workspace_id, user_id)`, `ON DELETE CASCADE`)
- `workspace_invitations` (UUID PK, `workspace_id`, `email`, `invited_by`, `role` in `ADMIN | MEMBER`, unique SHA-256 `token_hash`, `status` in `PENDING | ACCEPTED | REVOKED | EXPIRED`, `expires_at`, `accepted_at`, `revoked_at`)
- `refresh_tokens` (UUID PK, `user_id`, unique SHA-256 `token_hash`, `token_family`, `replaced_by_token_id`, `expires_at`, `revoked_at`)
- `email_verification_tokens` and `password_reset_tokens` (UUID PK, `user_id`, unique SHA-256 `token_hash`, `expires_at`, `used_at`)

### 1.2 Backend Authentication, Security & Workspaces (`backend/`)
- Added `spring-boot-starter-security-oauth2-resource-server` (`NimbusJwtEncoder` / `NimbusJwtDecoder` HS256).
- `JwtService` validates `JWT_SECRET` from environment variables (>= 32 bytes required on startup; never hardcoded) and issues/validates short-lived access tokens.
- `AuthService` & `AuthController`: registration (`201`, BCrypt password hashing, duplicate-email `409`), login (`200`, generic `401` on bad credentials), refresh-token rotation with family revocation on reuse detection via `HttpOnly; SameSite=Lax` cookie, logout revocation + cookie clearing, `/api/v1/auth/me`, `/api/v1/users/me` (`GET`/`PATCH`), `change-password`, anti-enumeration `forgot-password` / `resend-verification`, `reset-password`, and `verify-email`.
- `AuthRateLimitFilter`: per-IP fixed-window abuse protection (`429 RATE_LIMIT_EXCEEDED` + `Retry-After`) on authentication endpoints.
- `EmailDeliveryService` / `ConfiguredEmailDeliveryService`: explicit transactional email abstraction without fake delivery or token logging; SMTP configuration placeholders documented in `.env.example` and `docs/AUTHENTICATION.md`.
- `WorkspaceAuthorizationService`, `WorkspaceService`, `WorkspaceInvitationService`, `WorkspaceController`, and `InvitationController`: service-layer multi-tenant membership and RBAC checks (`OWNER`, `ADMIN`, `MEMBER`) enforcing owner protection, cross-workspace isolation (`403 WORKSPACE_ACCESS_DENIED`), invitation token hashing, email matching, expiry/revocation checks, and single-acceptance enforcement.

### 1.3 Frontend Horizontal-Navbar Redesign & Phase 2 UI (`frontend/`)
- Removed the left vertical sidebar completely and implemented a ~72px horizontal top navbar (`TopNav.tsx`) with custom SVG `EVIDARA` branding, centered links (`Dashboard`, `My Research`, `Discover Papers`, `Evidence Analysis`, `Comparisons`), right-side search, real `Workspace Selector`, live service status popover, `User Profile` dropdown, and responsive mobile navigation drawer.
- Applied the scientific theme (`#F7F9F8` background, `#FFFFFF` cards/surfaces, `#202C35` primary text, `#718096` secondary text, `#347F76` accent, `#E8F2EF` light accent, `#E6EBE8` borders).
- Implemented `AuthContext` (in-memory JWT access token + `HttpOnly` cookie session bootstrap + Axios `401` refresh interceptor with `withCredentials: true`), `ProtectedRoute`, auth routes (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`), workspace management (`/workspaces`, `/workspaces/create`), and account settings (`/settings/profile`, `/settings/security`, `/settings`).
- Redesigned Public Landing Page (`/` and `/landing`), Dashboard (`/dashboard`), My Research workspace with horizontal tabs (`Overview | Papers | Evidence | Comparisons | Research Gaps`), Discover Papers (`/discover`), Evidence Analysis (`/evidence`), and Comparisons & Methodology Table (`/comparisons`), preserving live Auth/Workspace/Health APIs while clearly marking Phase 3+ scholarly analysis views as `UI Preview · NLP Deferred`.

---

## 2. Commands Executed & Observed Results

### 2.1 Java Backend (`backend/`)
- Command: `.\mvnw.cmd package` (Java `25.0.1`, Spring Boot `4.2.0`, `test` profile using H2 in `MODE=PostgreSQL`)
- Result: **PASSED** — `Tests run: 22, Failures: 0, Errors: 0, Skipped: 0`, `BUILD SUCCESS` in `20.577s`, repackaged JAR built cleanly.
- Suites executed:
  - `ActuatorAndExceptionIntegrationTest` (4 tests: `/actuator/health`, `/api/v1/health`, `/api/health`, `/api/v1/info`, `/api/info`, `/v3/api-docs`, authenticated `404` and unauthenticated `401`)
  - `AuthFlowIntegrationTest` (5 tests: registration + BCrypt + duplicate email `409`, login + invalid password `401` + `/me` + profile update, unauthenticated/invalid JWT rejection, refresh rotation + reuse family revocation + logout, email verification + forgot/reset password + anti-enumeration)
  - `SystemControllerTest` (3 tests: `/api/v1/health`, `/api/health`, `503` degraded, `/api/v1/info`, `/api/info`)
  - `EvidaraApplicationTests` (1 test: Spring context startup)
  - `DatabaseConnectivityCheckerTest` (1 test: JDBC health probe)
  - `AuthRateLimitFilterTest` (1 test: `429 RATE_LIMIT_EXCEEDED` + `Retry-After`)
  - `JwtServiceTest` (3 tests: missing/short secret rejection, tampering rejection, cross-key rejection)
  - `WorkspaceIsolationAndRbacIntegrationTest` (3 tests: cross-workspace isolation `403`, multiple workspaces per user, `OWNER`/`ADMIN`/`MEMBER` permissions & owner protection, invitation double-accept/revoke/expiry/email-mismatch checks)

### 2.2 Frontend (`frontend/`)
- Command: `npm run build` (`tsc -b && vite build`) -> **PASSED** (`1697` modules transformed, built in `11.13s`, zero TypeScript errors).
- Command: `npm test` (`vitest run`) -> **PASSED** (`1` test file, `6 passed` in `8.84s`: landing page + no sidebar, protected route redirect to `/login`, login error/success flow, registration validation & redirect, workspace switch + Research Gaps tab + logout, and all protected route renders).
- Live Vite server probe (`http://localhost:5173/`): HTTP `200`, verified updated `LandingPage.tsx` and `TopNav.tsx` modules served cleanly.

### 2.3 Python NLP Service (`nlp-service/`)
- Command: `.\.venv\Scripts\python.exe -m pytest -v` -> **PASSED** (`4 passed` in `1.13s`, 1 Starlette `httpx`/`httpx2` deprecation warning).
- Live probe (`http://127.0.0.1:8001/health`): responded `up`.

---

## 3. Known Limitations & Manual Verification Items

1. **H2 Test Profile vs. Live PostgreSQL 19 Verification:**
   - The 22 automated Maven tests ran against H2 configured with `MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH` with Flyway disabled (`spring.flyway.enabled=false`) because Docker Desktop daemon was not running for Testcontainers and `.env` does not yet define `JWT_SECRET`.
   - **H2 tests verify Spring/JPA/security behavior, not live PostgreSQL 19 migration execution.** To apply `V2__create_auth_and_workspace_tables.sql` against PostgreSQL 19 (`evidara_db`), add a >=32-byte `JWT_SECRET` to `.env` (from `.env.example`) and restart `.\mvnw.cmd spring-boot:run`.
2. **Browser Visual Inspection:**
   - Automated Chrome DevTools browser connection (`chrome_devtools:list_pages`) could not connect because Chrome remote debugging (`DevToolsActivePort`) was not enabled on the host. All routes, layout structure, and responsive controls were verified via TypeScript compilation, Vite production build, Vitest component tests, and live Vite HTTP module checks; manual browser walkthrough across desktop and mobile widths is recommended after adding `JWT_SECRET` and restarting the backend.
3. **Email Provider:**
   - Real email delivery is intentionally disabled (`MAIL_PROVIDER=disabled`) until SMTP credentials are provisioned in `.env` and wired to a concrete mail transport.
