-- SoloNova Phase 4 Migration: Creator Onboarding, Profiles & Verification
-- Run this migration in your Supabase SQL Editor AFTER Phase 3 migration.
-- Compliance note: This schema stores NO raw Aadhaar numbers, biometrics, or biometric templates.

-- 1. Verification Status Enum (shared by identity & liveness workflows)
do $$ begin
  create type public.verification_status as enum (
    'not_started',
    'pending',
    'in_progress',
    'verified',
    'failed',
    'manual_review_required'
  );
exception
  when duplicate_object then null;
end $$;

-- 2. Creator Categories lookup table
create table if not exists public.creator_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.creator_categories (slug, name, description, sort_order) values
  ('fashion-style', 'Fashion & Style', 'Apparel, styling, ethnic wear, and personal fashion creators.', 1),
  ('beauty-skincare', 'Beauty & Skincare', 'Makeup, skincare routines, grooming, and cosmetics.', 2),
  ('food-dining', 'Food & Dining', 'Restaurants, recipes, street food, cafes, and culinary reviews.', 3),
  ('travel-hospitality', 'Travel & Hospitality', 'Destinations, stays, itineraries, and travel storytelling.', 4),
  ('tech-gadgets', 'Tech & Gadgets', 'Consumer technology, apps, software, and product reviews.', 5),
  ('fitness-wellness', 'Fitness & Wellness', 'Training, yoga, nutrition, mental wellness, and sports.', 6),
  ('lifestyle', 'Lifestyle', 'Everyday living, home decor, routines, and personal vlogs.', 7),
  ('finance-business', 'Finance & Business', 'Personal finance education, careers, and entrepreneurship.', 8),
  ('education-skills', 'Education & Skills', 'Tutorials, exam prep, productivity, and learning.', 9),
  ('entertainment-comedy', 'Entertainment & Comedy', 'Skits, pop culture, music, film, and regional comedy.', 10),
  ('parenting-family', 'Parenting & Family', 'Family life, childcare tips, and household recommendations.', 11),
  ('automotive', 'Automotive', 'Cars, motorcycles, EVs, and mobility reviews.', 12)
on conflict (slug) do nothing;

-- 3. Public Creator Profiles (separate from private verification data)
create table if not exists public.creator_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  display_name text not null default '',
  bio text not null default '',
  primary_category text not null default '',
  main_niche text not null default '',
  primary_platforms text[] not null default array['Instagram']::text[],
  content_language text not null default 'English',
  primary_audience_location text not null default '',
  media_kit_url text,
  previous_collaborations_summary text,
  city text not null default '',
  state text not null default '',
  country text not null default 'India',
  onboarding_step integer not null default 1 check (onboarding_step between 1 and 7),
  onboarding_completed boolean not null default false,
  onboarding_completed_at timestamptz,
  profile_visibility text not null default 'public' check (profile_visibility in ('public', 'unlisted', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_creator_profiles_user_id on public.creator_profiles (user_id);
create index if not exists idx_creator_profiles_category on public.creator_profiles (primary_category);
create index if not exists idx_creator_profiles_city on public.creator_profiles (city);

drop trigger if exists trg_creator_profiles_updated_at on public.creator_profiles;
create trigger trg_creator_profiles_updated_at
  before update on public.creator_profiles
  for each row execute function public.handle_updated_at();

-- 4. Creator Social Accounts
create table if not exists public.creator_social_accounts (
  id uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  platform text not null check (platform in ('instagram', 'youtube', 'linkedin', 'x', 'other')),
  username text not null,
  profile_url text not null,
  connection_status text not null default 'submitted' check (connection_status in ('submitted', 'connected', 'pending_reconnect', 'disconnected')),
  data_source text not null default 'creator_submitted' check (data_source in ('creator_submitted', 'official_api', 'authorised_third_party')),
  metrics_connected boolean not null default false,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, platform)
);

create index if not exists idx_creator_social_accounts_user_id on public.creator_social_accounts (user_id);

drop trigger if exists trg_creator_social_accounts_updated_at on public.creator_social_accounts;
create trigger trg_creator_social_accounts_updated_at
  before update on public.creator_social_accounts
  for each row execute function public.handle_updated_at();

-- 5. Creator Portfolios
create table if not exists public.creator_portfolios (
  id uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  item_type text not null default 'reel' check (item_type in ('reel', 'post', 'story', 'video', 'campaign', 'media_kit', 'other')),
  url text not null,
  brand_name text,
  description text,
  created_at timestamptz not null default now()
);

create index if not exists idx_creator_portfolios_user_id on public.creator_portfolios (user_id);

-- 6. Consent Records (informed consent audit trail)
create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  consent_type text not null check (consent_type in ('identity_verification', 'liveness_verification', 'privacy_policy', 'terms_of_service')),
  policy_version text not null default 'v1.0',
  consent_text text not null,
  granted_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists idx_consent_records_user_id on public.consent_records (user_id, consent_type);

-- 7. Identity Verifications (PRIVATE - never exposed to businesses or other creators)
create table if not exists public.identity_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  legal_name_for_verification text,
  date_of_birth date,
  provider_name text not null default 'demo',
  is_demo boolean not null default true,
  provider_reference_id text,
  status public.verification_status not null default 'not_started',
  consent_record_id uuid references public.consent_records (id) on delete set null,
  failure_reason text,
  review_notes text,
  submitted_at timestamptz,
  verified_at timestamptz,
  reviewed_by uuid references public.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_identity_verifications_status on public.identity_verifications (status);

drop trigger if exists trg_identity_verifications_updated_at on public.identity_verifications;
create trigger trg_identity_verifications_updated_at
  before update on public.identity_verifications
  for each row execute function public.handle_updated_at();

-- 8. Liveness Verifications (PRIVATE - separate workflow from identity verification)
create table if not exists public.liveness_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  provider_name text not null default 'demo',
  is_demo boolean not null default true,
  provider_reference_id text,
  status public.verification_status not null default 'not_started',
  consent_record_id uuid references public.consent_records (id) on delete set null,
  failure_reason text,
  review_notes text,
  submitted_at timestamptz,
  verified_at timestamptz,
  reviewed_by uuid references public.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_liveness_verifications_status on public.liveness_verifications (status);

drop trigger if exists trg_liveness_verifications_updated_at on public.liveness_verifications;
create trigger trg_liveness_verifications_updated_at
  before update on public.liveness_verifications
  for each row execute function public.handle_updated_at();

-- 9. Verification Provider Events (webhook/callback log - admin only)
create table if not exists public.verification_provider_events (
  id uuid primary key default gen_random_uuid(),
  verification_kind text not null check (verification_kind in ('identity', 'liveness', 'gstin')),
  provider_name text not null,
  provider_reference_id text,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed boolean not null default false,
  received_at timestamptz not null default now()
);

-- 10. Enable Row Level Security
alter table public.creator_categories enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.creator_social_accounts enable row level security;
alter table public.creator_portfolios enable row level security;
alter table public.consent_records enable row level security;
alter table public.identity_verifications enable row level security;
alter table public.liveness_verifications enable row level security;
alter table public.verification_provider_events enable row level security;

-- 11. RLS Policies: creator_categories (public read, admin manage)
drop policy if exists "Anyone can read active creator categories" on public.creator_categories;
create policy "Anyone can read active creator categories"
  on public.creator_categories for select
  using (is_active = true or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins can manage creator categories" on public.creator_categories;
create policy "Admins can manage creator categories"
  on public.creator_categories for all
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 12. RLS Policies: creator_profiles
drop policy if exists "Creators can manage own profile" on public.creator_profiles;
create policy "Creators can manage own profile"
  on public.creator_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated users can view public creator profiles" on public.creator_profiles;
create policy "Authenticated users can view public creator profiles"
  on public.creator_profiles for select
  using (
    profile_visibility = 'public'
    and onboarding_completed = true
    or public.has_role(auth.uid(), 'admin')
  );

-- 13. RLS Policies: creator_social_accounts
drop policy if exists "Creators can manage own social accounts" on public.creator_social_accounts;
create policy "Creators can manage own social accounts"
  on public.creator_social_accounts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated users can view social accounts of public creators" on public.creator_social_accounts;
create policy "Authenticated users can view social accounts of public creators"
  on public.creator_social_accounts for select
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = creator_profile_id
        and cp.profile_visibility = 'public'
        and cp.onboarding_completed = true
    )
    or public.has_role(auth.uid(), 'admin')
  );

-- 14. RLS Policies: creator_portfolios
drop policy if exists "Creators can manage own portfolio items" on public.creator_portfolios;
create policy "Creators can manage own portfolio items"
  on public.creator_portfolios for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated users can view portfolios of public creators" on public.creator_portfolios;
create policy "Authenticated users can view portfolios of public creators"
  on public.creator_portfolios for select
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = creator_profile_id
        and cp.profile_visibility = 'public'
        and cp.onboarding_completed = true
    )
    or public.has_role(auth.uid(), 'admin')
  );

-- 15. RLS Policies: consent_records (owner insert/read, admin read)
drop policy if exists "Users can insert own consent records" on public.consent_records;
create policy "Users can insert own consent records"
  on public.consent_records for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can view own consent records" on public.consent_records;
create policy "Users can view own consent records"
  on public.consent_records for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

-- 16. RLS Policies: identity_verifications (STRICTLY PRIVATE)
-- Owners can view and initiate their own record, NOT self-approve to 'verified'.
drop policy if exists "Users can view own identity verification" on public.identity_verifications;
create policy "Users can view own identity verification"
  on public.identity_verifications for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Users can initiate own identity verification" on public.identity_verifications;
create policy "Users can initiate own identity verification"
  on public.identity_verifications for insert
  with check (
    auth.uid() = user_id
    and status in ('not_started', 'pending', 'in_progress')
  );

drop policy if exists "Users can update own non-verified identity request" on public.identity_verifications;
create policy "Users can update own non-verified identity request"
  on public.identity_verifications for update
  using (auth.uid() = user_id and status <> 'verified')
  with check (
    auth.uid() = user_id
    and status in ('not_started', 'pending', 'in_progress')
  );

drop policy if exists "Admins can review identity verifications" on public.identity_verifications;
create policy "Admins can review identity verifications"
  on public.identity_verifications for update
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 17. RLS Policies: liveness_verifications (STRICTLY PRIVATE)
drop policy if exists "Users can view own liveness verification" on public.liveness_verifications;
create policy "Users can view own liveness verification"
  on public.liveness_verifications for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Users can initiate own liveness verification" on public.liveness_verifications;
create policy "Users can initiate own liveness verification"
  on public.liveness_verifications for insert
  with check (
    auth.uid() = user_id
    and status in ('not_started', 'pending', 'in_progress')
  );

drop policy if exists "Users can update own non-verified liveness request" on public.liveness_verifications;
create policy "Users can update own non-verified liveness request"
  on public.liveness_verifications for update
  using (auth.uid() = user_id and status <> 'verified')
  with check (
    auth.uid() = user_id
    and status in ('not_started', 'pending', 'in_progress')
  );

drop policy if exists "Admins can review liveness verifications" on public.liveness_verifications;
create policy "Admins can review liveness verifications"
  on public.liveness_verifications for update
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 18. RLS Policies: verification_provider_events (admin only)
drop policy if exists "Admins can view verification provider events" on public.verification_provider_events;
create policy "Admins can view verification provider events"
  on public.verification_provider_events for select
  using (public.has_role(auth.uid(), 'admin'));

-- 19. Allow admins to insert notifications for users (e.g. verification review decisions)
drop policy if exists "Admins can insert notifications" on public.notifications;
create policy "Admins can insert notifications"
  on public.notifications for insert
  with check (public.has_role(auth.uid(), 'admin'));

-- 20. Safe public summary function for verification badges (exposes booleans only, never private data)
create or replace function public.get_creator_verification_badges(target_user_id uuid)
returns table (
  identity_verified boolean,
  liveness_verified boolean,
  instagram_connected boolean,
  metrics_connected boolean,
  solonova_creator_verified boolean,
  is_demo_verification boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce((select iv.status = 'verified' from public.identity_verifications iv where iv.user_id = target_user_id), false),
    coalesce((select lv.status = 'verified' from public.liveness_verifications lv where lv.user_id = target_user_id), false),
    coalesce((select exists (select 1 from public.creator_social_accounts csa where csa.user_id = target_user_id and csa.platform = 'instagram')), false),
    coalesce((select exists (select 1 from public.creator_social_accounts csa where csa.user_id = target_user_id and csa.metrics_connected = true)), false),
    coalesce(
      (select iv.status = 'verified' from public.identity_verifications iv where iv.user_id = target_user_id)
      and (select lv.status = 'verified' from public.liveness_verifications lv where lv.user_id = target_user_id)
      and exists (select 1 from public.creator_social_accounts csa where csa.user_id = target_user_id and csa.platform = 'instagram'),
      false
    ),
    coalesce(
      (select iv.is_demo from public.identity_verifications iv where iv.user_id = target_user_id),
      true
    ) or coalesce(
      (select lv.is_demo from public.liveness_verifications lv where lv.user_id = target_user_id),
      true
    );
$$;

grant execute on function public.get_creator_verification_badges(uuid) to authenticated;
