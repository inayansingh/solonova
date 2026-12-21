-- SoloNova Phase 7: Creator Pricing Intelligence
-- Run this migration in your Supabase SQL Editor AFTER Phases 3, 4, 5, and 6 migrations.

-- 1. Pricing Model Versions
create table if not exists public.pricing_model_versions (
  id uuid primary key default gen_random_uuid(),
  version_code text not null unique,
  name text not null,
  methodology_type text not null default 'rules_based' check (methodology_type in ('rules_based', 'calibrated_statistical', 'hybrid')),
  description text not null,
  parameters jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.pricing_model_versions (version_code, name, methodology_type, description, parameters, is_active)
values (
  'v1.0-rules-india',
  'SoloNova Transparent Rules Engine v1.0 (INR)',
  'rules_based',
  'Multi-factor rules-based pricing estimator combining reach/views, engagement quality, niche, deliverable effort, usage rights, exclusivity, and urgency. Clearly labelled as indicative guidance rather than guaranteed market rates.',
  '{"currency": "INR", "view_priority_weight": 0.65, "follower_fallback_weight": 0.35}'::jsonb,
  true
)
on conflict (version_code) do nothing;

-- 2. Pricing Inputs Snapshot
create table if not exists public.pricing_inputs (
  id uuid primary key default gen_random_uuid(),
  requested_by_user_id uuid not null references public.users (id) on delete cascade,
  creator_user_id uuid not null references public.users (id) on delete cascade,
  model_version_code text not null references public.pricing_model_versions (version_code),
  deliverable_type text not null,
  quantity integer not null default 1 check (quantity >= 1),
  creator_snapshot jsonb not null default '{}'::jsonb,
  campaign_requirements jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_pricing_inputs_creator
  on public.pricing_inputs (creator_user_id, created_at desc);

-- 3. Creator Pricing Estimates
create table if not exists public.creator_pricing_estimates (
  id uuid primary key default gen_random_uuid(),
  pricing_input_id uuid not null references public.pricing_inputs (id) on delete cascade,
  requested_by_user_id uuid not null references public.users (id) on delete cascade,
  creator_user_id uuid not null references public.users (id) on delete cascade,
  model_version_code text not null references public.pricing_model_versions (version_code),
  deliverable_type text not null,
  currency text not null default 'INR',
  estimated_min integer not null check (estimated_min >= 0),
  indicative_min integer not null check (indicative_min >= 0),
  indicative_max integer not null check (indicative_max >= 0),
  premium_max integer not null check (premium_max >= 0),
  suggested_bid integer not null check (suggested_bid >= 0),
  package_estimate integer not null check (package_estimate >= 0),
  confidence_level text not null check (confidence_level in ('low', 'medium', 'high')),
  data_completeness_score integer not null check (data_completeness_score between 0 and 100),
  is_ai_estimate boolean not null default true,
  factors jsonb not null default '[]'::jsonb,
  explanation text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_creator_pricing_estimates_creator
  on public.creator_pricing_estimates (creator_user_id, created_at desc);

create index if not exists idx_creator_pricing_estimates_requester
  on public.creator_pricing_estimates (requested_by_user_id, created_at desc);

-- 4. Historical Accepted/Completed Pricing (for future statistical calibration)
create table if not exists public.pricing_history (
  id uuid primary key default gen_random_uuid(),
  creator_user_id uuid not null references public.users (id) on delete cascade,
  business_user_id uuid references public.users (id) on delete set null,
  deliverable_type text not null,
  agreed_amount integer not null check (agreed_amount >= 0),
  currency text not null default 'INR',
  source_type text not null default 'accepted_proposal' check (source_type in ('accepted_proposal', 'completed_campaign', 'verified_historical')),
  campaign_id uuid,
  recorded_at timestamptz not null default now()
);

create index if not exists idx_pricing_history_creator
  on public.pricing_history (creator_user_id, recorded_at desc);

-- 5. Enable Row Level Security
alter table public.pricing_model_versions enable row level security;
alter table public.pricing_inputs enable row level security;
alter table public.creator_pricing_estimates enable row level security;
alter table public.pricing_history enable row level security;

drop policy if exists "Authenticated users can read pricing model versions" on public.pricing_model_versions;
create policy "Authenticated users can read pricing model versions"
  on public.pricing_model_versions for select
  using (auth.role() = 'authenticated');

drop policy if exists "Admins can manage pricing model versions" on public.pricing_model_versions;
create policy "Admins can manage pricing model versions"
  on public.pricing_model_versions for all
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Users can insert own pricing inputs" on public.pricing_inputs;
create policy "Users can insert own pricing inputs"
  on public.pricing_inputs for insert
  with check (auth.uid() = requested_by_user_id);

drop policy if exists "Requesters, creators, and admins can view pricing inputs" on public.pricing_inputs;
create policy "Requesters, creators, and admins can view pricing inputs"
  on public.pricing_inputs for select
  using (
    auth.uid() = requested_by_user_id
    or auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "Users can insert own pricing estimates" on public.creator_pricing_estimates;
create policy "Users can insert own pricing estimates"
  on public.creator_pricing_estimates for insert
  with check (auth.uid() = requested_by_user_id);

drop policy if exists "Requesters, creators, and admins can view pricing estimates" on public.creator_pricing_estimates;
create policy "Requesters, creators, and admins can view pricing estimates"
  on public.creator_pricing_estimates for select
  using (
    auth.uid() = requested_by_user_id
    or auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "Creators, businesses, and admins can view relevant pricing history" on public.pricing_history;
create policy "Creators, businesses, and admins can view relevant pricing history"
  on public.pricing_history for select
  using (
    auth.uid() = creator_user_id
    or auth.uid() = business_user_id
    or public.has_role(auth.uid(), 'admin')
  );
