# Evidara — Authentication & Token Lifecycle (Phase 2)

## 1. Overview

Evidara implements stateless **JWT bearer access tokens** paired with **HttpOnly rotating refresh-token cookies**, backed by Spring Security 7 (Spring Boot 4.2.0), PostgreSQL 19, and Flyway migration `V2__create_auth_and_workspace_tables.sql`.

---

## 2. Password & Token Security Decisions

| Mechanism | Implementation | Security Property |
| --- | --- | --- |
| **Password Hashing** | `BCryptPasswordEncoder` (strength configurable via `AUTH_BCRYPT_STRENGTH`, default `10`) | Plaintext passwords are never stored or returned in API responses/logs. |
| **Email Normalization** | `trim().toLowerCase(Locale.ROOT)` enforced in DTOs, entities, and service layer | Prevents case/whitespace duplicate accounts (`uq_users_email`). |
| **JWT Access Tokens** | HS256 via Spring Security `NimbusJwtEncoder` / `NimbusJwtDecoder`, signed with `JWT_SECRET` (>= 32 bytes) | Short-lived (`900s` default); carries `iss`, `sub`, `iat`, `exp`, `jti`, `email`, `name`, `email_verified`, `token_type=access`. |
| **Refresh Tokens** | 32-byte `SecureRandom` opaque token stored as SHA-256 hex digest in `refresh_tokens` | Delivered via `HttpOnly`, `SameSite=Lax` cookie (`evidara_refresh_token`, path `/api/v1/auth`). |
| **Token Rotation & Reuse Detection** | Every `/api/v1/auth/refresh` revokes the previous refresh token and issues a replacement in the same `token_family` | Presenting a previously rotated/revoked token revokes the entire `token_family` immediately. |
| **Verification & Reset Tokens** | 32-byte `SecureRandom` tokens stored as SHA-256 hex digests in `email_verification_tokens` and `password_reset_tokens` | Single-use (`used_at`), time-limited (`expires_at`); password reset revokes all active user refresh tokens. |
| **Abuse Protection** | `AuthRateLimitFilter` per-client-IP sliding/fixed window (`429 RATE_LIMIT_EXCEEDED` + `Retry-After`) | Protects `/login`, `/register`, `/forgot-password`, `/reset-password`, `/resend-verification`, and `/refresh`. |
| **Frontend Token Handling** | Access token stored **in memory only** (`apiClient.ts`); refresh cookie handled automatically via `withCredentials: true` | Eliminates persistent `localStorage` storage of refresh or long-lived tokens. |

---

## 3. Environment Configuration

Required in `.env` before starting `backend`:

```env
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_characters_long
JWT_ACCESS_TOKEN_TTL_SECONDS=900
JWT_REFRESH_TOKEN_TTL_SECONDS=604800
EMAIL_VERIFICATION_TTL_SECONDS=86400
PASSWORD_RESET_TTL_SECONDS=3600
INVITATION_TTL_SECONDS=604800
AUTH_REFRESH_COOKIE_NAME=evidara_refresh_token
AUTH_COOKIE_SECURE=false
AUTH_COOKIE_SAME_SITE=Lax
AUTH_BCRYPT_STRENGTH=10
AUTH_RATE_LIMIT_ENABLED=true
AUTH_RATE_LIMIT_MAX_REQUESTS=30
AUTH_RATE_LIMIT_WINDOW_SECONDS=60
FRONTEND_BASE_URL=http://localhost:5173
```

> **Production Note:** Set `AUTH_COOKIE_SECURE=true` behind HTTPS and generate `JWT_SECRET` using a cryptographically random 256+ bit secret. The backend refuses to start if `JWT_SECRET` is blank or shorter than 32 bytes.

---

## 4. Email Delivery Abstraction

`EmailDeliveryService` defines transactional dispatch methods (`sendEmailVerification`, `sendPasswordReset`, `sendWorkspaceInvitation`). In Phase 2, `ConfiguredEmailDeliveryService` leaves real SMTP disabled when `MAIL_PROVIDER=disabled` or `MAIL_HOST` is blank—never fabricating fake email delivery and never logging raw tokens or token URLs.

To wire a real SMTP provider in production, configure:

```env
MAIL_PROVIDER=smtp
MAIL_HOST=smtp.your-provider.org
MAIL_PORT=587
MAIL_USERNAME=your_smtp_user
MAIL_PASSWORD=your_smtp_password
MAIL_FROM=no-reply@your-domain.org
```

and provide a `JavaMailSender`-backed implementation of `EmailDeliveryService`.

---

## 5. Authentication Endpoints (`/api/v1/auth` & `/api/v1/users`)

| Method & Path | Auth | Behavior |
| --- | --- | --- |
| `POST /api/v1/auth/register` | Public | Registers user, creates verification token, returns access token + sets `HttpOnly` refresh cookie (`201`). Duplicate email returns `409 EMAIL_ALREADY_REGISTERED`. |
| `POST /api/v1/auth/login` | Public | Verifies BCrypt password + `ACTIVE` status, returns access token + sets `HttpOnly` refresh cookie (`200`). Invalid credentials return generic `401`. |
| `POST /api/v1/auth/refresh` | Public (Cookie) | Validates & rotates `evidara_refresh_token` cookie; detects token reuse and revokes token family. |
| `POST /api/v1/auth/logout` | Public (Cookie) | Revokes active refresh token and clears `evidara_refresh_token` cookie (`Max-Age=0`). |
| `GET /api/v1/auth/me` | Bearer JWT | Returns current authenticated user profile (`UserProfileResponse`). |
| `GET /api/v1/users/me` | Bearer JWT | Returns current authenticated user profile. |
| `PATCH /api/v1/users/me` | Bearer JWT | Updates authenticated user's `fullName`. |
| `POST /api/v1/auth/change-password` | Bearer JWT | Validates current password, updates BCrypt hash, revokes all active refresh tokens, clears refresh cookie. |
| `POST /api/v1/auth/forgot-password` | Public | Generates hashed reset token if active account exists; always returns generic `200` to prevent account enumeration. |
| `POST /api/v1/auth/reset-password` | Public | Validates reset token (`400` invalid, `409` reused, `410` expired), updates password, revokes refresh tokens. |
| `POST /api/v1/auth/verify-email` | Public | Validates verification token and marks `emailVerified = true`. |
| `POST /api/v1/auth/resend-verification` | Public | Issues fresh verification token if unverified active account exists; returns anti-enumeration `200`. |

### Example Login Response (`200 OK`)

```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt-bearer-token>",
    "tokenType": "Bearer",
    "expiresInSeconds": 900,
    "user": {
      "id": "b6d9f1a4-3f62-4e78-9d2d-2a8e4b6c1f01",
      "fullName": "Dr. Ada Lovelace",
      "email": "ada@evidara.org",
      "accountStatus": "ACTIVE",
      "emailVerified": false,
      "createdAt": "2026-12-12T11:20:00Z"
    }
  },
  "error": null,
  "timestamp": "2026-12-12T11:20:00Z"
}
```
