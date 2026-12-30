-- ============================================================================
-- Steno — Phase 4: Pure PostgreSQL Initial Schema
-- Works on ANY PostgreSQL instance (local, Docker, Neon, Render, Railway).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TABLES, PRIMARY/FOREIGN KEYS & CONSTRAINTS
-- ----------------------------------------------------------------------------

-- Users (authentication identity handled by our Express JWT + scrypt auth)
create table if not exists users (
  user_id uuid primary key default gen_random_uuid(),
  email text not null unique check (position('@' in email) > 1),
  password_hash text not null,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Profiles (1:1 with users)
create table if not exists profiles (
  user_id uuid primary key references users (user_id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  display_name text not null default '' check (char_length(display_name) <= 100),
  avatar_url text not null default '' check (char_length(avatar_url) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Preferences (1:1 with profiles)
create table if not exists preferences (
  user_id uuid primary key references profiles (user_id) on delete cascade,
  default_layout text not null default 'Plain paper' check (
    default_layout in ('Plain paper', 'Cream', 'Ruled notebook', 'Typewriter')
  ),
  default_font text not null default 'courier' check (
    default_font in ('courier', 'special-elite', 'fraunces', 'lora', 'inter')
  ),
  transcription_language text not null default 'en-US' check (
    transcription_language in ('en-US', 'en-GB', 'en-IN', 'es-ES', 'fr-FR', 'de-DE', 'hi-IN')
  ),
  updated_at timestamptz not null default now()
);

-- Documents (N:1 with profiles)
create table if not exists documents (
  document_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (user_id) on delete cascade,
  title text not null default '' check (char_length(title) <= 200),
  content jsonb not null default jsonb_build_object(
    'intro', '',
    'notes', '',
    'flow', '[]'::jsonb,
    'columns', jsonb_build_array('No.', 'Section', 'Status'),
    'rows', '[]'::jsonb,
    'summary', null
  ) check (jsonb_typeof(content) = 'object'),
  paper_layout text not null default 'Plain paper' check (
    paper_layout in ('Plain paper', 'Cream', 'Ruled notebook', 'Typewriter')
  ),
  font text not null default 'courier' check (
    font in ('courier', 'special-elite', 'fraunces', 'lora', 'inter')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Document versions (N:1 with documents)
create table if not exists document_versions (
  version_id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents (document_id) on delete cascade,
  version_number integer not null check (version_number > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  created_at timestamptz not null default now(),
  unique (document_id, version_number)
);

-- ----------------------------------------------------------------------------
-- 2. INDEXES (search, sorting, ownership filters, version history)
-- ----------------------------------------------------------------------------

create index if not exists idx_users_lower_email
  on users (lower(email));

create index if not exists idx_documents_user_updated
  on documents (user_id, updated_at desc);

create index if not exists idx_documents_user_created
  on documents (user_id, created_at desc);

create index if not exists idx_documents_user_title
  on documents (user_id, lower(title));

create index if not exists idx_documents_content_gin
  on documents using gin (content);

create index if not exists idx_document_versions_doc_version
  on document_versions (document_id, version_number desc);

-- ----------------------------------------------------------------------------
-- 3. TRIGGERS (auto-update updated_at timestamps)
-- ----------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on users;
create trigger trg_users_updated_at
  before update on users
  for each row execute function set_updated_at();

drop trigger if exists trg_profiles_updated_at on profiles;
create trigger trg_profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

drop trigger if exists trg_preferences_updated_at on preferences;
create trigger trg_preferences_updated_at
  before update on preferences
  for each row execute function set_updated_at();

drop trigger if exists trg_documents_updated_at on documents;
create trigger trg_documents_updated_at
  before update on documents
  for each row execute function set_updated_at();
