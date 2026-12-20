-- BNMPC VERSE initial schema.
-- Apply only after reviewing the project-specific verification and authentication flow.
create extension if not exists pgcrypto;

create type public.account_status as enum ('pending','approved','rejected','suspended','banned');
create type public.content_status as enum ('pending','published','rejected','hidden');
create type public.platform_mode as enum ('online','maintenance','emergency_offline');
create type public.admin_role as enum ('owner','verification_admin','content_admin','chat_moderator','safety_moderator','community_admin');

create table public.student_registry (
  id uuid primary key default gen_random_uuid(),
  unique_code_hash text not null unique,
  batch text not null,
  department text not null,
  section text not null,
  roll_number text not null,
  account_status public.account_status not null default 'pending',
  auth_user_id uuid unique,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid
);

create table public.registration_requests (
  id uuid primary key default gen_random_uuid(),
  unique_code_hash text not null unique,
  batch text not null,
  department text not null,
  section text not null,
  roll_number text not null,
  id_card_object_path text not null,
  anonymous_username text not null,
  status public.account_status not null default 'pending',
  review_reason text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  anonymous_username text not null unique,
  avatar_path text,
  bio text not null default '',
  created_at timestamptz not null default now()
);

create table public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.admin_role not null,
  created_at timestamptz not null default now()
);

create table public.platform_settings (
  id boolean primary key default true check (id),
  mode public.platform_mode not null default 'maintenance',
  public_notice text not null default 'BNMPC VERSE is preparing for launch.',
  changed_by uuid,
  changed_at timestamptz not null default now()
);
insert into public.platform_settings (id) values (true) on conflict (id) do nothing;

-- Global write/read gate. Public maintenance notice remains readable while the site is offline.
create or replace function public.platform_is_online()
returns boolean language sql stable security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.platform_settings ps
    where ps.id = true and ps.mode = 'online'
  )
$$;

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id),
  community_id uuid,
  body text not null,
  status public.content_status not null default 'pending',
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id),
  body text not null,
  status public.content_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  scope text not null check (scope in ('global','batch','department','section')),
  batch text,
  department text,
  section text,
  status public.content_status not null default 'pending',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','blocked')),
  created_at timestamptz not null default now(),
  primary key (community_id,user_id)
);

create table public.chat_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  community_id uuid references public.communities(id),
  status public.content_status not null default 'pending',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.chat_groups(id) on delete cascade,
  author_id uuid not null references auth.users(id),
  body text not null,
  moderation_state text not null default 'screening' check (moderation_state in ('screening','pending_review','visible','blocked')),
  created_at timestamptz not null default now()
);

create table public.approval_queue (
  id uuid primary key default gen_random_uuid(),
  item_type text not null,
  item_id uuid not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  submitted_by uuid references auth.users(id),
  reviewed_by uuid references auth.users(id),
  review_reason text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id),
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  action text not null,
  target_type text,
  target_id text,
  reason text,
  created_at timestamptz not null default now()
);

-- Authorization helpers. Admin roles are stored in a protected table, never user-editable metadata.
create or replace function public.is_admin()
returns boolean language sql stable security invoker
set search_path = ''
as $$
  select exists (select 1 from public.admin_roles ar where ar.user_id = (select auth.uid()))
$$;

create or replace function public.is_owner()
returns boolean language sql stable security invoker
set search_path = ''
as $$
  select exists (select 1 from public.admin_roles ar where ar.user_id = (select auth.uid()) and ar.role = 'owner')
$$;

-- RLS on every exposed table.
alter table public.student_registry enable row level security;
alter table public.registration_requests enable row level security;
alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.platform_settings enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.chat_groups enable row level security;
alter table public.chat_messages enable row level security;
alter table public.approval_queue enable row level security;
alter table public.reports enable row level security;
alter table public.audit_logs enable row level security;

-- Private registry and registration identity documents are only available through trusted Edge Functions.
revoke all on public.student_registry from anon, authenticated;
revoke all on public.registration_requests from anon, authenticated;
revoke all on public.audit_logs from anon, authenticated;
revoke all on public.approval_queue from anon, authenticated;

-- Profiles expose anonymous identity only.
create policy "profiles visible to signed in users" on public.profiles
for select to authenticated using ((select public.platform_is_online()));
create policy "users can update own anonymous profile" on public.profiles
for update to authenticated using (user_id = (select auth.uid()) and (select public.platform_is_online()))
with check (user_id = (select auth.uid()) and (select public.platform_is_online()));

-- Published posts/comments are visible; users can only submit their own pending content.
create policy "published posts visible" on public.posts
for select to authenticated using ((select public.platform_is_online()) and (status = 'published' or author_id = (select auth.uid()) or (select public.is_admin())));
create policy "users submit pending posts" on public.posts
for insert to authenticated with check (author_id = (select auth.uid()) and status = 'pending' and (select public.platform_is_online()));
create policy "published comments visible" on public.comments
for select to authenticated using ((select public.platform_is_online()) and (status = 'published' or author_id = (select auth.uid()) or (select public.is_admin())));
create policy "users submit pending comments" on public.comments
for insert to authenticated with check (author_id = (select auth.uid()) and status = 'pending' and (select public.platform_is_online()));

create policy "approved communities visible" on public.communities
for select to authenticated using ((select public.platform_is_online()) and (status = 'published' or (select public.is_admin())));
create policy "users request community" on public.communities
for insert to authenticated with check (created_by = (select auth.uid()) and status = 'pending' and (select public.platform_is_online()));

create policy "members see own memberships" on public.community_members
for select to authenticated using ((select public.platform_is_online()) and (user_id = (select auth.uid()) or (select public.is_admin())));
create policy "users request own membership" on public.community_members
for insert to authenticated with check (user_id = (select auth.uid()) and status = 'pending' and (select public.platform_is_online()));

create policy "approved chat groups visible" on public.chat_groups
for select to authenticated using ((select public.platform_is_online()) and (status = 'published' or (select public.is_admin())));
create policy "users submit chat group requests" on public.chat_groups
for insert to authenticated with check (created_by = (select auth.uid()) and status = 'pending' and (select public.platform_is_online()));

create policy "chat messages visible only after screening" on public.chat_messages
for select to authenticated using ((select public.platform_is_online()) and (moderation_state = 'visible' or author_id = (select auth.uid()) or (select public.is_admin())));
create policy "users submit messages to screening" on public.chat_messages
for insert to authenticated with check (author_id = (select auth.uid()) and moderation_state = 'screening' and (select public.platform_is_online()));

create policy "reports submit own" on public.reports
for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "reporters see own reports and admins see all" on public.reports
for select to authenticated using (reporter_id = (select auth.uid()) or (select public.is_admin()));

create policy "platform mode readable" on public.platform_settings
for select to anon, authenticated using (true);
create policy "only owner can update platform mode" on public.platform_settings
for update to authenticated using ((select public.is_owner()))
with check ((select public.is_owner()));

create policy "admins read roles" on public.admin_roles
for select to authenticated using (user_id = (select auth.uid()) or (select public.is_owner()));

-- Do not grant broad writes to approval/audit tables. Trusted server-side functions manage them.
grant select on public.platform_settings to anon, authenticated;
grant update on public.platform_settings to authenticated;
grant select on public.profiles, public.posts, public.comments, public.communities,
  public.community_members, public.chat_groups, public.chat_messages, public.reports, public.admin_roles
to authenticated;
grant insert on public.posts, public.comments, public.communities, public.community_members,
  public.chat_groups, public.chat_messages, public.reports to authenticated;

-- NOTE: create the first owner role only through a trusted, one-time server-side bootstrap.
-- Never expose service-role credentials in the browser.
