-- ============================================================================
-- Steno — Phase 3: Google OAuth2 Support
-- Allows passwordless Google-authenticated accounts and links google_id.
-- ============================================================================

alter table users
  alter column password_hash drop not null,
  add column if not exists auth_provider text not null default 'email'
    check (auth_provider in ('email', 'google')),
  add column if not exists google_id text unique;
