-- Todo List Web App — schema
-- Run this in the Supabase SQL editor (or with the Supabase CLI) before the app.
--
-- Security model:
--   * Authentication is custom and lives in public.users / public.sessions.
--   * The app talks to Postgres only from the Next.js server with the
--     service-role key. The service-role key must never reach the browser.
--   * RLS is enabled on every table with no policies, and anon/authenticated
--     have no table privileges. This is a deny-by-default safety net: if a
--     public key ever tries to query the tables directly, it gets nothing.

begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_email_length check (char_length(email) between 3 and 254),
  constraint users_email_lowercase check (email = lower(email))
);

comment on table public.users is
  'Application users for the custom email/password auth flow. Passwords are scrypt hashes.';

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  last_used_at timestamptz not null default now(),
  constraint sessions_token_hash_length check (char_length(token_hash) = 64)
);

comment on table public.sessions is
  'Opaque, database-backed sessions. Only a SHA-256 hash of the cookie token is stored.';

create index if not exists sessions_user_id_idx on public.sessions (user_id);
create index if not exists sessions_expires_at_idx on public.sessions (expires_at);

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lists_name_length check (char_length(name) between 1 and 100)
);

comment on table public.lists is 'Todo lists. owner_id is the user who controls sharing and deletion.';

create index if not exists lists_owner_id_idx on public.lists (owner_id);

create table if not exists public.list_members (
  list_id uuid not null references public.lists (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  role text not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (list_id, user_id),
  constraint list_members_role_check check (role in ('viewer', 'editor'))
);

comment on table public.list_members is
  'Per-list sharing. Owners are stored on lists.owner_id, never in this table.';

create index if not exists list_members_user_id_idx on public.list_members (user_id);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  text text not null,
  done boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint items_text_length check (char_length(text) between 1 and 500),
  constraint items_position_nonnegative check (position >= 0)
);

comment on table public.items is 'Items inside a list. Open items sort before done items.';

create index if not exists items_list_id_position_idx
  on public.items (list_id, done, position, created_at);

create table if not exists public.login_attempts (
  id bigint generated always as identity primary key,
  key text not null,
  attempted_at timestamptz not null default now()
);

comment on table public.login_attempts is
  'Short-lived login throttling records. key is a SHA-256 hash of email + IP.';

create index if not exists login_attempts_key_attempted_at_idx
  on public.login_attempts (key, attempted_at desc);

-- ---------------------------------------------------------------------------
-- Updated-at and consistency helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

drop trigger if exists lists_set_updated_at on public.lists;
create trigger lists_set_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- Keep the list's updated_at meaningful when its items change.
create or replace function public.touch_list_from_item()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    update public.lists set updated_at = now() where id = old.list_id;
    return old;
  end if;

  update public.lists set updated_at = now() where id = new.list_id;
  return new;
end;
$$;

drop trigger if exists items_touch_list on public.items;
create trigger items_touch_list
  after insert or update or delete on public.items
  for each row execute function public.touch_list_from_item();

-- An owner cannot accidentally be added to list_members.
create or replace function public.prevent_owner_membership()
returns trigger
language plpgsql
as $$
begin
  if exists (
    select 1
    from public.lists
    where id = new.list_id and owner_id = new.user_id
  ) then
    raise exception 'The list owner cannot be a member of their own list';
  end if;

  return new;
end;
$$;

drop trigger if exists list_members_prevent_owner on public.list_members;
create trigger list_members_prevent_owner
  before insert or update of list_id, user_id on public.list_members
  for each row execute function public.prevent_owner_membership();

-- ---------------------------------------------------------------------------
-- Deny-by-default access
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.sessions enable row level security;
alter table public.lists enable row level security;
alter table public.list_members enable row level security;
alter table public.items enable row level security;
alter table public.login_attempts enable row level security;

-- No policies are created on purpose. The Next.js server uses the
-- service-role key, which bypasses RLS. Everyone else is denied.
revoke all on table public.users from anon, authenticated;
revoke all on table public.sessions from anon, authenticated;
revoke all on table public.lists from anon, authenticated;
revoke all on table public.list_members from anon, authenticated;
revoke all on table public.items from anon, authenticated;
revoke all on table public.login_attempts from anon, authenticated;

revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.touch_list_from_item() from public, anon, authenticated;
revoke all on function public.prevent_owner_membership() from public, anon, authenticated;

grant usage on schema public to service_role;
grant all on table public.users to service_role;
grant all on table public.sessions to service_role;
grant all on table public.lists to service_role;
grant all on table public.list_members to service_role;
grant all on table public.items to service_role;
grant all on table public.login_attempts to service_role;
grant all on all sequences in schema public to service_role;

commit;
