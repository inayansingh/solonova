-- SoloNova Phase 8: Campaign Marketplace
-- Run this migration in your Supabase SQL Editor AFTER Phases 3–7 migrations.

-- 1. Campaigns
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  business_user_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  brand_name text not null,
  description text not null,
  objective text not null,
  industry text not null default '',
  target_audience text not null default '',
  preferred_category text not null default '',
  preferred_niche text not null default '',
  preferred_location text not null default '',
  required_platform text not null default 'instagram',
  deliverable_type text not null default 'instagram_reel',
  creators_required integer not null default 1 check (creators_required >= 1),
  start_date date,
  end_date date,
  application_deadline date,
  submission_deadline date,
  usage_rights text not null default 'organic_only',
  exclusivity text not null default 'none',
  revision_rounds integer not null default 2 check (revision_rounds >= 0),
  budget_min integer not null default 0 check (budget_min >= 0),
  budget_max integer not null default 0 check (budget_max >= 0),
  additional_instructions text,
  status text not null default 'draft' check (status in ('draft', 'published', 'closed', 'completed')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_campaigns_status on public.campaigns (status, created_at desc);
create index if not exists idx_campaigns_business on public.campaigns (business_user_id, created_at desc);

drop trigger if exists trg_campaigns_updated_at on public.campaigns;
create trigger trg_campaigns_updated_at
  before update on public.campaigns
  for each row execute function public.handle_updated_at();

-- 2. Campaign Deliverables
create table if not exists public.campaign_deliverables (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  deliverable_type text not null,
  quantity integer not null default 1 check (quantity >= 1),
  usage_rights text not null default 'organic_only',
  notes text,
  created_at timestamptz not null default now()
);

-- 3. Campaign Applications
create table if not exists public.campaign_applications (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  creator_user_id uuid not null references public.users (id) on delete cascade,
  status text not null default 'submitted' check (
    status in ('submitted', 'shortlisted', 'clarification_requested', 'accepted', 'rejected', 'withdrawn')
  ),
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, creator_user_id)
);

create index if not exists idx_campaign_applications_campaign on public.campaign_applications (campaign_id);
create index if not exists idx_campaign_applications_creator on public.campaign_applications (creator_user_id);

drop trigger if exists trg_campaign_applications_updated_at on public.campaign_applications;
create trigger trg_campaign_applications_updated_at
  before update on public.campaign_applications
  for each row execute function public.handle_updated_at();

-- 4. Creator Proposals & Bidding History
create table if not exists public.creator_proposals (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.campaign_applications (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  creator_user_id uuid not null references public.users (id) on delete cascade,
  pitch_summary text not null,
  suggested_approach text not null,
  proposed_deliverables text not null,
  bid_amount integer not null check (bid_amount >= 0),
  currency text not null default 'INR',
  estimated_timeline_days integer not null default 7 check (estimated_timeline_days >= 1),
  portfolio_links text[] not null default '{}'::text[],
  additional_notes text,
  business_feedback text,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_creator_proposals_updated_at on public.creator_proposals;
create trigger trg_creator_proposals_updated_at
  before update on public.creator_proposals
  for each row execute function public.handle_updated_at();

-- 5. Campaign Shortlists
create table if not exists public.campaign_shortlists (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  business_user_id uuid not null references public.users (id) on delete cascade,
  creator_user_id uuid not null references public.users (id) on delete cascade,
  notes text,
  created_at timestamptz not null default now(),
  unique (campaign_id, creator_user_id)
);

-- 6. Campaign Collaborations (created when a proposal is accepted)
create table if not exists public.campaign_collaborations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  application_id uuid not null unique references public.campaign_applications (id) on delete cascade,
  business_user_id uuid not null references public.users (id) on delete cascade,
  creator_user_id uuid not null references public.users (id) on delete cascade,
  agreed_deliverables text not null,
  agreed_price integer not null check (agreed_price >= 0),
  currency text not null default 'INR',
  submission_deadline date,
  status text not null default 'active' check (status in ('active', 'in_review', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_campaign_collaborations_updated_at on public.campaign_collaborations;
create trigger trg_campaign_collaborations_updated_at
  before update on public.campaign_collaborations
  for each row execute function public.handle_updated_at();

-- 7. Enable RLS
alter table public.campaigns enable row level security;
alter table public.campaign_deliverables enable row level security;
alter table public.campaign_applications enable row level security;
alter table public.creator_proposals enable row level security;
alter table public.campaign_shortlists enable row level security;
alter table public.campaign_collaborations enable row level security;

-- 8. RLS Policies: campaigns
drop policy if exists "Authenticated users can view published campaigns" on public.campaigns;
create policy "Authenticated users can view published campaigns"
  on public.campaigns for select
  using (
    status in ('published', 'closed', 'completed')
    or auth.uid() = business_user_id
    or public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "Businesses can manage own campaigns" on public.campaigns;
create policy "Businesses can manage own campaigns"
  on public.campaigns for all
  using (auth.uid() = business_user_id or public.has_role(auth.uid(), 'admin'))
  with check (auth.uid() = business_user_id or public.has_role(auth.uid(), 'admin'));

-- 9. RLS Policies: campaign_deliverables
drop policy if exists "Users can view deliverables of visible campaigns" on public.campaign_deliverables;
create policy "Users can view deliverables of visible campaigns"
  on public.campaign_deliverables for select
  using (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_id
        and (c.status in ('published', 'closed', 'completed') or c.business_user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
    )
  );

drop policy if exists "Businesses can manage own campaign deliverables" on public.campaign_deliverables;
create policy "Businesses can manage own campaign deliverables"
  on public.campaign_deliverables for all
  using (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_id
        and (c.business_user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
    )
  )
  with check (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_id
        and (c.business_user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
    )
  );

-- 10. RLS Policies: campaign_applications & creator_proposals
drop policy if exists "Creators and campaign owners can view applications" on public.campaign_applications;
create policy "Creators and campaign owners can view applications"
  on public.campaign_applications for select
  using (
    auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaigns c
      where c.id = campaign_id and c.business_user_id = auth.uid()
    )
  );

drop policy if exists "Creators can insert own applications" on public.campaign_applications;
create policy "Creators can insert own applications"
  on public.campaign_applications for insert
  with check (auth.uid() = creator_user_id);

drop policy if exists "Owners and creators can update applications" on public.campaign_applications;
create policy "Owners and creators can update applications"
  on public.campaign_applications for update
  using (
    auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaigns c
      where c.id = campaign_id and c.business_user_id = auth.uid()
    )
  );

drop policy if exists "Creators and campaign owners can view proposals" on public.creator_proposals;
create policy "Creators and campaign owners can view proposals"
  on public.creator_proposals for select
  using (
    auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaigns c
      where c.id = campaign_id and c.business_user_id = auth.uid()
    )
  );

drop policy if exists "Creators can insert own proposals" on public.creator_proposals;
create policy "Creators can insert own proposals"
  on public.creator_proposals for insert
  with check (auth.uid() = creator_user_id);

drop policy if exists "Owners and creators can update proposals" on public.creator_proposals;
create policy "Owners and creators can update proposals"
  on public.creator_proposals for update
  using (
    auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaigns c
      where c.id = campaign_id and c.business_user_id = auth.uid()
    )
  );

-- 11. RLS Policies: campaign_shortlists
drop policy if exists "Business owners can manage own shortlists" on public.campaign_shortlists;
create policy "Business owners can manage own shortlists"
  on public.campaign_shortlists for all
  using (auth.uid() = business_user_id or public.has_role(auth.uid(), 'admin'))
  with check (auth.uid() = business_user_id or public.has_role(auth.uid(), 'admin'));

-- 12. RLS Policies: campaign_collaborations
drop policy if exists "Participants can view collaborations" on public.campaign_collaborations;
create policy "Participants can view collaborations"
  on public.campaign_collaborations for select
  using (
    auth.uid() = business_user_id
    or auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "Business owners can create collaborations" on public.campaign_collaborations;
create policy "Business owners can create collaborations"
  on public.campaign_collaborations for insert
  with check (auth.uid() = business_user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Participants can update collaborations" on public.campaign_collaborations;
create policy "Participants can update collaborations"
  on public.campaign_collaborations for update
  using (
    auth.uid() = business_user_id
    or auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
  );

-- 13. Allow marketplace participants to send cross-user notifications and record pricing_history on acceptance
drop policy if exists "Authenticated users can send marketplace notifications" on public.notifications;
create policy "Authenticated users can send marketplace notifications"
  on public.notifications for insert
  with check (auth.role() = 'authenticated');

drop policy if exists "Businesses can record accepted pricing history" on public.pricing_history;
create policy "Businesses can record accepted pricing history"
  on public.pricing_history for insert
  with check (auth.uid() = business_user_id or public.has_role(auth.uid(), 'admin'));
