# Evidara — Workspace Access Control & Multi-Tenancy (Phase 2)

## 1. Multi-Tenant Isolation Model

Every future research resource in Evidara (papers, claims, passages, comparisons, research gaps) is owned by a **Workspace** (`workspaces.id`). All workspace-scoped API calls enforce **service-layer membership verification** (`WorkspaceAuthorizationService`) using the authenticated user ID extracted from the validated JWT (`SecurityUtils.requireCurrentUserId()`), never trusting workspace IDs passed by the frontend.

If an authenticated user requests or mutates a `workspaceId` where they have no `workspace_members` record, `WorkspaceAuthorizationService.requireMembership(...)` throws `ForbiddenException("WORKSPACE_ACCESS_DENIED")` (`HTTP 403`) without revealing whether that UUID exists.

---

## 2. Database Schema (`V2__create_auth_and_workspace_tables.sql`)

- **`workspaces`:** `id (UUID PK)`, `name`, `slug (UNIQUE)`, `description`, `created_by -> users(id)`, `created_at`, `updated_at`.
- **`workspace_members`:** `id (UUID PK)`, `workspace_id -> workspaces(id) ON DELETE CASCADE`, `user_id -> users(id) ON DELETE CASCADE`, `role (OWNER | ADMIN | MEMBER)`, `joined_at`, `UNIQUE (workspace_id, user_id)`.
- **`workspace_invitations`:** `id (UUID PK)`, `workspace_id -> workspaces(id) ON DELETE CASCADE`, `email`, `invited_by -> users(id)`, `role (ADMIN | MEMBER)`, `token_hash (UNIQUE)`, `status (PENDING | ACCEPTED | REVOKED | EXPIRED)`, `expires_at`, `accepted_at`, `revoked_at`, `created_at`.

---

## 3. Role Permission Matrix

The workspace creator automatically receives `OWNER`.

| Action | `OWNER` | `ADMIN` | `MEMBER` | Non-Member |
| --- | --- | --- | --- | --- |
| View workspace details (`GET /workspaces/{id}`) | Allowed | Allowed | Allowed | `403 Forbidden` |
| List workspace members (`GET /workspaces/{id}/members`) | Allowed | Allowed | Allowed | `403 Forbidden` |
| Update workspace settings (`PATCH /workspaces/{id}`) | Allowed | Allowed | `403 Forbidden` | `403 Forbidden` |
| Delete workspace (`DELETE /workspaces/{id}`) | Allowed | `403 Forbidden` | `403 Forbidden` | `403 Forbidden` |
| Create / list invitations (`POST/GET .../invitations`) | Allowed | Allowed | `403 Forbidden` | `403 Forbidden` |
| Revoke invitation (`POST /invitations/{id}/revoke`) | Allowed | Allowed | `403 Forbidden` | `403 Forbidden` |
| Update `MEMBER`/`ADMIN` role (`PATCH .../members/{memberId}`) | Allowed (sole Owner protected) | Allowed for `MEMBER`/`ADMIN` (`403` on `OWNER` or promoting to `OWNER`) | `403 Forbidden` | `403 Forbidden` |
| Remove `MEMBER`/`ADMIN` (`DELETE .../members/{memberId}`) | Allowed (`OWNER` protected) | Allowed (`403` on `OWNER`) | `403 Forbidden` | `403 Forbidden` |

---

## 4. Workspace & Invitation Endpoints (`/api/v1/workspaces`, `/api/v1/invitations`)

- `POST   /api/v1/workspaces` — Create workspace (creator becomes `OWNER`).
- `GET    /api/v1/workspaces` — List all workspaces where the caller is a member.
- `GET    /api/v1/workspaces/{workspaceId}` — Get workspace details (membership required).
- `PATCH  /api/v1/workspaces/{workspaceId}` — Update name/description (`OWNER` or `ADMIN`).
- `DELETE /api/v1/workspaces/{workspaceId}` — Delete workspace (`OWNER` only).
- `GET    /api/v1/workspaces/{workspaceId}/members` — List members (`OWNER`, `ADMIN`, or `MEMBER`).
- `PATCH  /api/v1/workspaces/{workspaceId}/members/{memberId}` — Update member role (`OWNER`/`ADMIN`, owner protected).
- `DELETE /api/v1/workspaces/{workspaceId}/members/{memberId}` — Remove member (`OWNER`/`ADMIN`, owner protected).
- `POST   /api/v1/workspaces/{workspaceId}/invitations` — Create invitation (`OWNER`/`ADMIN`; raw token never returned in JSON or logs).
- `GET    /api/v1/workspaces/{workspaceId}/invitations` — List invitations (`OWNER`/`ADMIN`).
- `POST   /api/v1/invitations/accept` — Accept invitation token (requires email match, unexpired `PENDING` status, non-revoked, and membership uniqueness).
- `POST   /api/v1/invitations/{invitationId}/revoke` — Revoke pending invitation (`OWNER`/`ADMIN` of the invitation's workspace).

### Example Create Workspace Request & Response

```json
// POST /api/v1/workspaces
{
  "name": "Clinical Glycemic Meta-Review",
  "description": "Cohort comparison across continuous glucose monitoring trials"
}
```

```json
{
  "success": true,
  "data": {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "name": "Clinical Glycemic Meta-Review",
    "slug": "clinical-glycemic-meta-review",
    "description": "Cohort comparison across continuous glucose monitoring trials",
    "role": "OWNER",
    "memberCount": 1,
    "createdBy": "b6d9f1a4-3f62-4e78-9d2d-2a8e4b6c1f01",
    "createdAt": "2026-12-12T11:25:00Z",
    "updatedAt": "2026-12-12T11:25:00Z"
  },
  "error": null,
  "timestamp": "2026-12-12T11:25:00Z"
}
```
