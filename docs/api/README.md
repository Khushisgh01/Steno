# Steno Backend REST API Documentation

**Base URL:** `http://localhost:5000/api/v1` (configurable via `PORT` and `API_PREFIX` in `server/.env`)  
**Tech Stack:** Node.js, Express.js (v5), HS256 JWT (via `node:crypto`), strict CORS allowlist.

## Seeded Demo Account

| Email | Password | Role |
|---|---|---|
| `demo@steno.app` | `password123` | `user` |

## Standard Response Format

**Success:**
```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": ["Validation detail 1", "Validation detail 2"],
  "requestId": "uuid-from-X-Request-Id"
}
```

## Authentication & Authorization

- Protected endpoints require: `Authorization: Bearer <token>`
- Tokens are signed HS256 JWTs issued by `POST /auth/register` and `POST /auth/login`.
- Logging out via `POST /auth/logout` revokes the token's `jti`.
- Draft endpoints enforce **ownership authorization** (`authorizeOwner`); admins bypass ownership checks.
- Role-based guard `authorizeRoles(...roles)` is available in `server/src/middlewares/authorize.middleware.js`.

## Middleware Pipeline

1. `requestLogger` — assigns/propagates `X-Request-Id` and logs method, URL, status, duration, and user ID.
2. `corsMiddleware` — strict origin allowlist driven by `CLIENT_ORIGIN`.
3. `express.json` — enforces `JSON_BODY_LIMIT`.
4. Route-level `authenticate`, `validate`, and `authorizeOwner` / `authorizeRoles`.
5. `notFoundHandler` — returns 404 JSON for unmatched routes.
6. `errorHandler` — centralized operational & unexpected error handler.

## Endpoints

### Health & Meta

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/` | Public | API overview and route map |
| `GET` | `/api/v1/health` | Public | Server status, uptime, memory, environment |
| `GET` | `/api/v1/meta` | Public | Available paper layouts, fonts, and transcription languages |

### Auth (`/api/v1/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create account (`fullName`, `email`, `password`, optional `displayName`). Returns `{ user, token }` |
| `POST` | `/auth/login` | Public | Authenticate (`email`, `password`). Returns `{ user, token }` |
| `POST` | `/auth/logout` | Optional | Revoke active Bearer token |
| `POST` | `/auth/forgot-password` | Public | Generate password reset token (`email`) |
| `POST` | `/auth/reset-password` | Public | Reset password (`token`, `newPassword`) |
| `GET` | `/auth/me` | Bearer | Get authenticated user profile |
| `PATCH` | `/auth/me` | Bearer | Update `fullName`, `displayName`, `avatarUrl`, or `preferences` |
| `POST` | `/auth/change-email` | Bearer | Update account email (`newEmail`) |
| `POST` | `/auth/change-password` | Bearer | Change password (`currentPassword`, `newPassword`) |
| `DELETE` | `/auth/me` | Bearer | Delete account and all owned drafts |

### Drafts (`/api/v1/drafts`)

All draft routes require `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/drafts` | Bearer | List user drafts. Query: `search`, `sort` (`updated` \| `created` \| `name`) |
| `POST` | `/drafts` | Bearer | Create a draft |
| `GET` | `/drafts/:id` | Bearer + Owner | Fetch a single draft |
| `PATCH` | `/drafts/:id` | Bearer + Owner | Partially update a draft |
| `DELETE` | `/drafts/:id` | Bearer + Owner | Delete a draft |
| `POST` | `/drafts/:id/duplicate` | Bearer + Owner | Duplicate an existing draft |
| `POST` | `/drafts/:id/summarize` | Bearer + Owner | Run extractive summary on draft |
| `GET` | `/drafts/:id/versions` | Bearer + Owner | List saved version snapshots (newest first) |
| `POST` | `/drafts/:id/versions` | Bearer + Owner | Create a new version snapshot |
| `POST` | `/drafts/:id/versions/:versionId/restore` | Bearer + Owner | Restore draft from a snapshot (auto-saves current state first) |

### Templates (`/api/v1/templates`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/templates` | Public | List built-in document templates |
| `GET` | `/templates/:id` | Public | Fetch a template by ID |
| `POST` | `/templates/:id/use` | Bearer | Clone a template into a new draft (optional `layout`, `font` overrides) |

## Postman Collection

Import both files from `docs/postman/`:
- `Steno_API.postman_collection.json`
- `Steno_Local.postman_environment.json`

Select the **Steno Local** environment, run **Login (Demo User)** to automatically populate `{{token}}`, then run any protected endpoint.
