-- SoloNova Phase 9: Campaign Collaboration and Content Delivery
-- Run this migration in your Supabase SQL Editor AFTER Phases 3–8 migrations.

-- 1. Deliverable Status Enum
do $$
begin
  create type public.deliverable_status as enum (
    'not_started',
    'in_progress',
    'submitted',
    'under_review',
    'revision_requested',
    'approved',
    'published',
    'completed'
  );
exception
  when duplicate_object then null;
end $$;

-- 2. Add deliverable_status tracking to campaign_collaborations
alter table public.campaign_collaborations
  add column if not exists deliverable_status public.deliverable_status not null default 'not_started',
  add column if not exists published_url text,
  add column if not exists completed_at timestamptz;

-- 3. Content Submissions (versioned)
create table if not exists public.content_submissions (
  id uuid primary key default gen_random_uuid(),
  collaboration_id uuid not null references public.campaign_collaborations (id) on delete cascade,
  submitted_by uuid not null references public.users (id) on delete cascade,
  content_type text not null default 'reel_link' check (
    content_type in ('reel_link', 'video_file_link', 'image_link', 'story_evidence', 'post_url', 'document_link')
  ),
  content_url text not null,
  caption text,
  notes text,
  version integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_content_submissions_collab
  on public.content_submissions (collaboration_id, created_at desc);

-- 4. Revision Requests
create table if not exists public.revision_requests (
  id uuid primary key default gen_random_uuid(),
  collaboration_id uuid not null references public.campaign_collaborations (id) on delete cascade,
  submission_id uuid references public.content_submissions (id) on delete set null,
  requested_by uuid not null references public.users (id) on delete cascade,
  instructions text not null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_revision_requests_collab
  on public.revision_requests (collaboration_id, created_at desc);

-- 5. Approvals
create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  collaboration_id uuid not null references public.campaign_collaborations (id) on delete cascade,
  submission_id uuid references public.content_submissions (id) on delete set null,
  approved_by uuid not null references public.users (id) on delete cascade,
  notes text,
  approved_at timestamptz not null default now()
);

create index if not exists idx_approvals_collab
  on public.approvals (collaboration_id, approved_at desc);

-- 6. Timestamped Collaboration Activity History
create table if not exists public.collaboration_activity_logs (
  id uuid primary key default gen_random_uuid(),
  collaboration_id uuid not null references public.campaign_collaborations (id) on delete cascade,
  actor_user_id uuid not null references public.users (id) on delete cascade,
  action_type text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_collab_activity_collab
  on public.collaboration_activity_logs (collaboration_id, created_at desc);

-- 7. Enable RLS
alter table public.content_submissions enable row level security;
alter table public.revision_requests enable row level security;
alter table public.approvals enable row level security;
alter table public.collaboration_activity_logs enable row level security;

-- 8. RLS Policies (restricted to collaboration participants & admins)
drop policy if exists "Participants can view content submissions" on public.content_submissions;
create policy "Participants can view content submissions"
  on public.content_submissions for select
  using (
    public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (cc.creator_user_id = auth.uid() or cc.business_user_id = auth.uid())
    )
  );

drop policy if exists "Creators can insert content submissions" on public.content_submissions;
create policy "Creators can insert content submissions"
  on public.content_submissions for insert
  with check (
    auth.uid() = submitted_by
    and exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (cc.creator_user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
    )
  );

drop policy if exists "Participants can view revision requests" on public.revision_requests;
create policy "Participants can view revision requests"
  on public.revision_requests for select
  using (
    public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (cc.creator_user_id = auth.uid() or cc.business_user_id = auth.uid())
    )
  );

drop policy if exists "Businesses can insert revision requests" on public.revision_requests;
create policy "Businesses can insert revision requests"
  on public.revision_requests for insert
  with check (
    auth.uid() = requested_by
    and exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (cc.business_user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
    )
  );

drop policy if exists "Participants can view approvals" on public.approvals;
create policy "Participants can view approvals"
  on public.approvals for select
  using (
    public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (cc.creator_user_id = auth.uid() or cc.business_user_id = auth.uid())
    )
  );

drop policy if exists "Businesses can insert approvals" on public.approvals;
create policy "Businesses can insert approvals"
  on public.approvals for insert
  with check (
    auth.uid() = approved_by
    and exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (cc.business_user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
    )
  );

drop policy if exists "Participants can view activity logs" on public.collaboration_activity_logs;
create policy "Participants can view activity logs"
  on public.collaboration_activity_logs for select
  using (
    public.has_role(auth.uid(), 'admin')
    or exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (cc.creator_user_id = auth.uid() or cc.business_user_id = auth.uid())
    )
  );

drop policy if exists "Participants can insert activity logs" on public.collaboration_activity_logs;
create policy "Participants can insert activity logs"
  on public.collaboration_activity_logs for insert
  with check (
    auth.uid() = actor_user_id
    and exists (
      select 1 from public.campaign_collaborations cc
      where cc.id = collaboration_id
        and (
          cc.creator_user_id = auth.uid()
          or cc.business_user_id = auth.uid()
          or public.has_role(auth.uid(), 'admin')
        )
    )
  );
