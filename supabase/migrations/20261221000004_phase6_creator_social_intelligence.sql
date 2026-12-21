-- SoloNova Phase 6: Creator Profiles and Social Media Intelligence
-- Run this migration in your Supabase SQL Editor AFTER Phase 3, 4, and 5 migrations.

-- 1. Source-attributed social media metrics
create table if not exists public.creator_social_metrics (
  id uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  social_account_id uuid references public.creator_social_accounts (id) on delete set null,
  platform text not null default 'instagram' check (platform in ('instagram', 'youtube', 'linkedin', 'x', 'other')),
  data_source text not null default 'creator_submitted' check (data_source in ('creator_submitted', 'media_kit', 'official_api', 'authorised_third_party')),
  source_label text not null default 'Creator-submitted analytics',
  followers_count integer check (followers_count is null or followers_count >= 0),
  avg_reel_views integer check (avg_reel_views is null or avg_reel_views >= 0),
  avg_story_views integer check (avg_story_views is null or avg_story_views >= 0),
  avg_post_reach integer check (avg_post_reach is null or avg_post_reach >= 0),
  avg_likes integer check (avg_likes is null or avg_likes >= 0),
  avg_comments integer check (avg_comments is null or avg_comments >= 0),
  avg_shares integer check (avg_shares is null or avg_shares >= 0),
  avg_saves integer check (avg_saves is null or avg_saves >= 0),
  engagement_rate numeric(6, 2) check (engagement_rate is null or engagement_rate >= 0),
  posts_per_week numeric(5, 2) check (posts_per_week is null or posts_per_week >= 0),
  top_audience_locations text[] not null default '{}'::text[],
  audience_age_summary text,
  audience_gender_summary text,
  evidence_url text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, platform)
);

create index if not exists idx_creator_social_metrics_user_id
  on public.creator_social_metrics (user_id);

drop trigger if exists trg_creator_social_metrics_updated_at on public.creator_social_metrics;
create trigger trg_creator_social_metrics_updated_at
  before update on public.creator_social_metrics
  for each row execute function public.handle_updated_at();

alter table public.creator_social_metrics enable row level security;

drop policy if exists "Creators can manage own social metrics" on public.creator_social_metrics;
create policy "Creators can manage own social metrics"
  on public.creator_social_metrics for all
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'))
  with check (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Authenticated users can view metrics of public creators" on public.creator_social_metrics;
create policy "Authenticated users can view metrics of public creators"
  on public.creator_social_metrics for select
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = creator_profile_id
        and cp.profile_visibility = 'public'
        and cp.onboarding_completed = true
    )
    or public.has_role(auth.uid(), 'admin')
  );

-- 2. Historical brand collaborations (creator-submitted or platform-verified)
create table if not exists public.creator_collaborations (
  id uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  brand_name text not null,
  campaign_title text not null,
  deliverable_type text not null default 'Instagram Reel',
  collaboration_year integer,
  outcome_summary text,
  proof_url text,
  is_platform_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_creator_collaborations_user_id
  on public.creator_collaborations (user_id);

alter table public.creator_collaborations enable row level security;

drop policy if exists "Creators can manage own collaborations" on public.creator_collaborations;
create policy "Creators can manage own collaborations"
  on public.creator_collaborations for all
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'))
  with check (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Authenticated users can view collaborations of public creators" on public.creator_collaborations;
create policy "Authenticated users can view collaborations of public creators"
  on public.creator_collaborations for select
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = creator_profile_id
        and cp.profile_visibility = 'public'
        and cp.onboarding_completed = true
    )
    or public.has_role(auth.uid(), 'admin')
  );

-- 3. Computed creator intelligence summaries
create table if not exists public.creator_intelligence_summaries (
  id uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles (id) on delete cascade,
  user_id uuid not null unique references public.users (id) on delete cascade,
  performance_summary text not null default '',
  engagement_tier text not null default 'insufficient_data',
  content_consistency_label text not null default 'Not assessed',
  data_completeness_score integer not null default 0 check (data_completeness_score between 0 and 100),
  confidence_level text not null default 'low' check (confidence_level in ('low', 'medium', 'high')),
  primary_data_source text not null default 'creator_submitted',
  risk_indicators jsonb not null default '[]'::jsonb,
  methodology_notes text not null default '',
  calculated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_creator_intelligence_summaries_updated_at on public.creator_intelligence_summaries;
create trigger trg_creator_intelligence_summaries_updated_at
  before update on public.creator_intelligence_summaries
  for each row execute function public.handle_updated_at();

alter table public.creator_intelligence_summaries enable row level security;

drop policy if exists "Creators can manage own intelligence summary" on public.creator_intelligence_summaries;
create policy "Creators can manage own intelligence summary"
  on public.creator_intelligence_summaries for all
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'))
  with check (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Authenticated users can view intelligence of public creators" on public.creator_intelligence_summaries;
create policy "Authenticated users can view intelligence of public creators"
  on public.creator_intelligence_summaries for select
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = creator_profile_id
        and cp.profile_visibility = 'public'
        and cp.onboarding_completed = true
    )
    or public.has_role(auth.uid(), 'admin')
  );
