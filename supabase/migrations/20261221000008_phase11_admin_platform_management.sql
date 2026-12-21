-- SoloNova Phase 11: Admin Panel and Platform Management
-- Run this migration in your Supabase SQL Editor AFTER Phases 3–10 migrations.

-- 1. Account status on public.users for admin account management
alter table public.users
  add column if not exists account_status text not null default 'active'
  check (account_status in ('active', 'suspended'));

-- 2. Immutable Admin Audit Logs
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_admin_id uuid not null references public.users (id) on delete cascade,
  action_type text not null,
  target_entity text not null,
  target_id text,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_logs_created
  on public.admin_audit_logs (created_at desc);

alter table public.admin_audit_logs enable row level security;

drop policy if exists "Admins can view audit logs" on public.admin_audit_logs;
create policy "Admins can view audit logs"
  on public.admin_audit_logs for select
  using (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins can insert audit logs" on public.admin_audit_logs;
create policy "Admins can insert audit logs"
  on public.admin_audit_logs for insert
  with check (public.has_role(auth.uid(), 'admin') and auth.uid() = actor_admin_id);

-- 3. Reported Profiles
create table if not exists public.reported_profiles (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid not null references public.users (id) on delete cascade,
  reported_user_id uuid not null references public.users (id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'under_review', 'resolved', 'dismissed')),
  admin_notes text,
  reviewed_by uuid references public.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_reported_profiles_status
  on public.reported_profiles (status, created_at desc);

alter table public.reported_profiles enable row level security;

drop policy if exists "Users can submit profile reports" on public.reported_profiles;
create policy "Users can submit profile reports"
  on public.reported_profiles for insert
  with check (auth.uid() = reporter_user_id);

drop policy if exists "Admins can view and manage reported profiles" on public.reported_profiles;
create policy "Admins can view and manage reported profiles"
  on public.reported_profiles for all
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 4. Platform Settings
create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text not null default '',
  updated_by uuid references public.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (key, value, description) values
  ('mandatory_gstin_onboarding', 'true'::jsonb, 'Require GSTIN submission during business onboarding for initial launch.'),
  ('demo_verification_mode', 'true'::jsonb, 'Keep identity, liveness, and GSTIN verification in clearly labelled Demo Mode until live providers are configured.'),
  ('freelancer_onboarding_enabled', 'false'::jsonb, 'Enable freelancer/marketing professional onboarding (deferred post-launch).'),
  ('default_revision_rounds', '2'::jsonb, 'Default revision rounds suggested when creating a new campaign brief.')
on conflict (key) do nothing;

alter table public.platform_settings enable row level security;

drop policy if exists "Authenticated users can read platform settings" on public.platform_settings;
create policy "Authenticated users can read platform settings"
  on public.platform_settings for select
  using (auth.role() = 'authenticated');

drop policy if exists "Admins can manage platform settings" on public.platform_settings;
create policy "Admins can manage platform settings"
  on public.platform_settings for all
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 5. Integration Logs
create table if not exists public.integration_logs (
  id uuid primary key default gen_random_uuid(),
  integration_name text not null,
  status text not null check (status in ('healthy', 'demo_mode', 'degraded', 'not_configured')),
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.integration_logs enable row level security;

drop policy if exists "Admins can view integration logs" on public.integration_logs;
create policy "Admins can view integration logs"
  on public.integration_logs for select
  using (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins can insert integration logs" on public.integration_logs;
create policy "Admins can insert integration logs"
  on public.integration_logs for insert
  with check (public.has_role(auth.uid(), 'admin'));

-- 6. Allow admins to update user account_status
drop policy if exists "Admins can update user account status" on public.users;
create policy "Admins can update user account status"
  on public.users for update
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
