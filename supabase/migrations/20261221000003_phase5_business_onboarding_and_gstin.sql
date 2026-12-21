-- SoloNova Phase 5: Business Onboarding and Mandatory GSTIN Verification
-- Run this migration in your Supabase SQL Editor AFTER Phase 3 and Phase 4 migrations.

-- 1. GSTIN verification status enum
do $$
begin
  create type public.gstin_status as enum (
    'not_submitted',
    'format_invalid',
    'pending_verification',
    'verified',
    'verification_failed',
    'manual_review_required'
  );
exception
  when duplicate_object then null;
end $$;

-- 2. Extend consent_records check constraint to allow business_gstin_verification
alter table public.consent_records
  drop constraint if exists consent_records_consent_type_check;

alter table public.consent_records
  add constraint consent_records_consent_type_check
  check (
    consent_type in (
      'identity_verification',
      'liveness_verification',
      'business_gstin_verification',
      'privacy_policy',
      'terms_of_service'
    )
  );

-- 3. Business profiles (brand/trading identity)
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  brand_name text not null default '',
  industry text not null default '',
  company_size text not null default '',
  website text,
  description text not null default '',
  city text not null default '',
  state text not null default '',
  onboarding_step integer not null default 1,
  onboarding_completed boolean not null default false,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_business_profiles_updated_at on public.business_profiles;
create trigger set_business_profiles_updated_at
  before update on public.business_profiles
  for each row execute function public.handle_updated_at();

alter table public.business_profiles enable row level security;

drop policy if exists "Owners can view their business profile" on public.business_profiles;
create policy "Owners can view their business profile"
  on public.business_profiles for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Authenticated users can view completed business profiles" on public.business_profiles;
create policy "Authenticated users can view completed business profiles"
  on public.business_profiles for select
  using (auth.role() = 'authenticated' and onboarding_completed = true);

drop policy if exists "Owners can insert their business profile" on public.business_profiles;
create policy "Owners can insert their business profile"
  on public.business_profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Owners can update their business profile" on public.business_profiles;
create policy "Owners can update their business profile"
  on public.business_profiles for update
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'))
  with check (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

-- 4. Authorised business contacts (restricted to owner and admin)
create table if not exists public.business_contacts (
  id uuid primary key default gen_random_uuid(),
  business_profile_id uuid not null references public.business_profiles (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  contact_name text not null,
  designation text not null default '',
  work_email text not null,
  phone text not null default '',
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_contacts_user_id
  on public.business_contacts (user_id);

drop trigger if exists set_business_contacts_updated_at on public.business_contacts;
create trigger set_business_contacts_updated_at
  before update on public.business_contacts
  for each row execute function public.handle_updated_at();

alter table public.business_contacts enable row level security;

drop policy if exists "Owners and admins can view business contacts" on public.business_contacts;
create policy "Owners and admins can view business contacts"
  on public.business_contacts for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Owners can manage their business contacts" on public.business_contacts;
create policy "Owners can manage their business contacts"
  on public.business_contacts for all
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'))
  with check (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

-- 5. Business GSTIN verifications (strictly separated from public profiles)
create table if not exists public.business_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  gstin text,
  legal_business_name text not null default '',
  trade_name text,
  state_code text,
  format_valid boolean not null default false,
  status public.gstin_status not null default 'not_submitted',
  provider_name text not null default 'demo_gstin',
  is_demo boolean not null default true,
  provider_reference_id text,
  provider_legal_name text,
  provider_trade_name text,
  provider_gst_status text,
  failure_reason text,
  review_notes text,
  reviewed_by uuid references public.users (id),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_verifications_status
  on public.business_verifications (status);

drop trigger if exists set_business_verifications_updated_at on public.business_verifications;
create trigger set_business_verifications_updated_at
  before update on public.business_verifications
  for each row execute function public.handle_updated_at();

alter table public.business_verifications enable row level security;

drop policy if exists "Owners and admins can view business verifications" on public.business_verifications;
create policy "Owners and admins can view business verifications"
  on public.business_verifications for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Owners can insert non-verified business verification" on public.business_verifications;
create policy "Owners can insert non-verified business verification"
  on public.business_verifications for insert
  with check (
    auth.uid() = user_id
    and status in ('not_submitted', 'format_invalid', 'pending_verification', 'manual_review_required')
  );

drop policy if exists "Owners can resubmit non-verified status; admins can review all" on public.business_verifications;
create policy "Owners can resubmit non-verified status; admins can review all"
  on public.business_verifications for update
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'))
  with check (
    public.has_role(auth.uid(), 'admin')
    or (
      auth.uid() = user_id
      and status in ('not_submitted', 'format_invalid', 'pending_verification', 'manual_review_required')
    )
  );

-- 6. Allow authenticated users to receive self-notifications during onboarding
drop policy if exists "Users can insert own notifications" on public.notifications;
create policy "Users can insert own notifications"
  on public.notifications for insert
  with check (auth.uid() = user_id);

-- 7. Safe public summary RPC (never exposes raw GSTIN or contact details)
create or replace function public.get_business_verification_summary(target_user_id uuid)
returns table (
  gstin_verified boolean,
  status public.gstin_status,
  is_demo boolean,
  brand_name text,
  legal_business_name text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce((select bv.status = 'verified' from public.business_verifications bv where bv.user_id = target_user_id), false) as gstin_verified,
    coalesce((select bv.status from public.business_verifications bv where bv.user_id = target_user_id), 'not_submitted'::public.gstin_status) as status,
    coalesce((select bv.is_demo from public.business_verifications bv where bv.user_id = target_user_id), true) as is_demo,
    coalesce((select bp.brand_name from public.business_profiles bp where bp.user_id = target_user_id), '') as brand_name,
    coalesce((select bv.legal_business_name from public.business_verifications bv where bv.user_id = target_user_id), '') as legal_business_name;
$$;

grant execute on function public.get_business_verification_summary(uuid) to authenticated;
