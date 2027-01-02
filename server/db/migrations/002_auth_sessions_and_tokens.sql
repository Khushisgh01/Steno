-- ============================================================================
-- Steno — Phase 3: Real Authentication, Email Verification & Refresh Sessions
-- Adds email verification status, hashed refresh tokens, and single-use
-- verification/password-reset tokens to PostgreSQL.
-- ============================================================================

alter table users
  add column if not exists email_verified boolean not null default false,
  add column if not exists email_verified_at timestamptz;

-- Hashed refresh tokens for stateful, revocable sessions
create table if not exists refresh_tokens (
  token_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (user_id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_refresh_tokens_user_id
  on refresh_tokens (user_id);

create index if not exists idx_refresh_tokens_expires_at
  on refresh_tokens (expires_at);

-- Single-use hashed tokens for email verification and password reset
create table if not exists auth_tokens (
  token_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (user_id) on delete cascade,
  purpose text not null check (purpose in ('email_verify', 'password_reset')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_auth_tokens_user_purpose
  on auth_tokens (user_id, purpose);
