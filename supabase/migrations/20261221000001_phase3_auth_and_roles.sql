-- SoloNova Phase 3 Migration: Users, Roles, Notifications & RLS
-- Run this migration in your Supabase SQL Editor (Dashboard -> SQL Editor).

-- 1. Enums
do $$ begin
  create type public.app_role as enum ('business', 'creator', 'freelancer', 'admin');
exception
  when duplicate_object then null;
end $$;

-- 2. Application Users table (mirrors auth.users safely)
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  phone text,
  city text,
  state text,
  country text not null default 'India',
  preferred_language text not null default 'English',
  email_notifications boolean not null default true,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. User Roles table (authoritative role storage, separate from public profiles)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  role public.app_role not null,
  is_primary boolean not null default true,
  assigned_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create index if not exists idx_user_roles_user_id on public.user_roles (user_id);
create index if not exists idx_user_roles_role on public.user_roles (role);

-- 4. Notifications table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  message text not null,
  category text not null default 'system',
  action_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on public.notifications (user_id, created_at desc);

-- 5. Updated-at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.handle_updated_at();

-- 6. Automatically mirror auth.users signup into public.users
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 7. Role helper function (used by RLS policies)
create or replace function public.has_role(check_user_id uuid, check_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = check_user_id
      and role = check_role
  );
$$;

-- 8. Safe RPC allowing an authenticated user to choose their INITIAL non-admin role once
create or replace function public.set_initial_account_role(selected_role public.app_role)
returns public.app_role
language plpgsql
security definer
set search_path = public
as $$
declare
  current_uid uuid := auth.uid();
  existing_count integer;
begin
  if current_uid is null then
    raise exception 'Authentication required';
  end if;

  if selected_role = 'admin' then
    raise exception 'Admin role cannot be self-assigned';
  end if;

  if selected_role = 'freelancer' then
    raise exception 'Freelancer onboarding is not enabled yet';
  end if;

  select count(*) into existing_count
  from public.user_roles
  where user_id = current_uid;

  if existing_count > 0 then
    raise exception 'Account role has already been assigned';
  end if;

  -- Ensure public.users row exists (in case user predated trigger)
  insert into public.users (id, email)
  select id, email from auth.users where id = current_uid
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role, is_primary)
  values (current_uid, selected_role, true);

  return selected_role;
end;
$$;

grant execute on function public.set_initial_account_role(public.app_role) to authenticated;

-- 9. Enable Row Level Security on all Phase 3 tables
alter table public.users enable row level security;
alter table public.user_roles enable row level security;
alter table public.notifications enable row level security;

-- 10. RLS Policies: public.users
drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

-- 11. RLS Policies: public.user_roles (read-only to owner; mutations via RPC or admin)
drop policy if exists "Users can read own roles" on public.user_roles;
create policy "Users can read own roles"
  on public.user_roles for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins can manage roles" on public.user_roles;
create policy "Admins can manage roles"
  on public.user_roles for all
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 12. RLS Policies: public.notifications
drop policy if exists "Users can view own notifications" on public.notifications;
create policy "Users can view own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

drop policy if exists "Users can update own notifications" on public.notifications;
create policy "Users can update own notifications"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
