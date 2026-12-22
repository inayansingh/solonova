-- SoloNova Phase 12: Payments, Platform Commission, Creator Payouts, Refunds & Contact Inquiries
-- Run this migration in your Supabase SQL Editor AFTER Phases 3–11 migrations.

-- 1. Configurable Platform Commission & Fee Rules
create table if not exists public.commission_configs (
  id uuid primary key default gen_random_uuid(),
  config_name text not null unique default 'default',
  business_fee_pct numeric(5,2) not null default 5.00 check (business_fee_pct >= 0 and business_fee_pct <= 50),
  creator_commission_pct numeric(5,2) not null default 10.00 check (creator_commission_pct >= 0 and creator_commission_pct <= 50),
  fixed_platform_fee_inr integer not null default 0 check (fixed_platform_fee_inr >= 0),
  min_payout_inr integer not null default 500 check (min_payout_inr >= 100),
  gst_rate_pct numeric(5,2) not null default 18.00 check (gst_rate_pct >= 0 and gst_rate_pct <= 28),
  tds_rate_pct numeric(5,2) not null default 0.00 check (tds_rate_pct >= 0 and tds_rate_pct <= 30),
  is_live_payments_approved boolean not null default false,
  notes text,
  updated_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.commission_configs enable row level security;

drop policy if exists "Authenticated users can read commission config" on public.commission_configs;
create policy "Authenticated users can read commission config"
  on public.commission_configs for select
  using (auth.uid() is not null);

drop policy if exists "Admins can manage commission config" on public.commission_configs;
create policy "Admins can manage commission config"
  on public.commission_configs for all
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

insert into public.commission_configs (config_name, business_fee_pct, creator_commission_pct, fixed_platform_fee_inr, min_payout_inr, gst_rate_pct, tds_rate_pct, is_live_payments_approved, notes)
values (
  'default',
  5.00,
  10.00,
  0,
  500,
  18.00,
  0.00,
  false,
  'Illustrative default configuration. Requires owner commercial approval before enabling live payments.'
)
on conflict (config_name) do nothing;

-- 2. Payment Orders & Commission Ledger
create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  collaboration_id uuid not null references public.campaign_collaborations (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  business_user_id uuid not null references public.users (id) on delete cascade,
  creator_user_id uuid not null references public.users (id) on delete cascade,
  gross_amount_inr integer not null check (gross_amount_inr > 0),
  business_fee_inr integer not null default 0 check (business_fee_inr >= 0),
  creator_deduction_inr integer not null default 0 check (creator_deduction_inr >= 0),
  fixed_fee_inr integer not null default 0 check (fixed_fee_inr >= 0),
  platform_commission_inr integer not null default 0 check (platform_commission_inr >= 0),
  gst_amount_inr integer not null default 0 check (gst_amount_inr >= 0),
  tds_amount_inr integer not null default 0 check (tds_amount_inr >= 0),
  business_total_inr integer not null check (business_total_inr > 0),
  creator_net_inr integer not null check (creator_net_inr >= 0),
  currency text not null default 'INR',
  provider text not null default 'razorpay',
  provider_order_id text unique,
  provider_payment_id text unique,
  invoice_number text unique,
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'failed', 'refunded', 'partially_refunded')),
  metadata jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_orders_business on public.payment_orders (business_user_id, created_at desc);
create index if not exists idx_payment_orders_creator on public.payment_orders (creator_user_id, created_at desc);
create index if not exists idx_payment_orders_collab on public.payment_orders (collaboration_id);

alter table public.payment_orders enable row level security;

drop policy if exists "Participants and admins can view payment orders" on public.payment_orders;
create policy "Participants and admins can view payment orders"
  on public.payment_orders for select
  using (
    auth.uid() = business_user_id
    or auth.uid() = creator_user_id
    or public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "Businesses can create payment orders for own collaborations" on public.payment_orders;
create policy "Businesses can create payment orders for own collaborations"
  on public.payment_orders for insert
  with check (auth.uid() = business_user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins can update payment orders" on public.payment_orders;
create policy "Admins can update payment orders"
  on public.payment_orders for update
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 3. Creator Payout Requests
create table if not exists public.payout_requests (
  id uuid primary key default gen_random_uuid(),
  creator_user_id uuid not null references public.users (id) on delete cascade,
  payment_order_id uuid not null references public.payment_orders (id) on delete cascade,
  amount_inr integer not null check (amount_inr > 0),
  destination_type text not null default 'upi' check (destination_type in ('upi', 'bank_transfer')),
  destination_masked text not null,
  status text not null default 'requested'
    check (status in ('requested', 'processing', 'settled', 'rejected')),
  provider_payout_id text,
  admin_notes text,
  processed_by uuid references public.users (id) on delete set null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_payout_requests_creator on public.payout_requests (creator_user_id, created_at desc);
create unique index if not exists idx_payout_requests_unique_order on public.payout_requests (payment_order_id) where status in ('requested', 'processing', 'settled');

alter table public.payout_requests enable row level security;

drop policy if exists "Creators and admins can view payout requests" on public.payout_requests;
create policy "Creators and admins can view payout requests"
  on public.payout_requests for select
  using (auth.uid() = creator_user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Creators can create own payout requests" on public.payout_requests;
create policy "Creators can create own payout requests"
  on public.payout_requests for insert
  with check (auth.uid() = creator_user_id);

drop policy if exists "Admins can manage payout requests" on public.payout_requests;
create policy "Admins can manage payout requests"
  on public.payout_requests for update
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 4. Refund Requests
create table if not exists public.refund_requests (
  id uuid primary key default gen_random_uuid(),
  payment_order_id uuid not null references public.payment_orders (id) on delete cascade,
  requested_by uuid not null references public.users (id) on delete cascade,
  amount_inr integer not null check (amount_inr > 0),
  reason text not null,
  status text not null default 'requested'
    check (status in ('requested', 'approved', 'processed', 'rejected')),
  provider_refund_id text,
  admin_notes text,
  processed_by uuid references public.users (id) on delete set null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.refund_requests enable row level security;

drop policy if exists "Participants and admins can view refund requests" on public.refund_requests;
create policy "Participants and admins can view refund requests"
  on public.refund_requests for select
  using (
    auth.uid() = requested_by
    or public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "Users can request refund for own orders" on public.refund_requests;
create policy "Users can request refund for own orders"
  on public.refund_requests for insert
  with check (auth.uid() = requested_by);

drop policy if exists "Admins can manage refund requests" on public.refund_requests;
create policy "Admins can manage refund requests"
  on public.refund_requests for update
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 5. Public Contact Inquiries
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  role text not null check (role in ('business', 'creator', 'agency', 'other')),
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.contact_inquiries enable row level security;

drop policy if exists "Anyone can submit contact inquiry" on public.contact_inquiries;
create policy "Anyone can submit contact inquiry"
  on public.contact_inquiries for insert
  with check (true);

drop policy if exists "Admins can view contact inquiries" on public.contact_inquiries;
create policy "Admins can view contact inquiries"
  on public.contact_inquiries for select
  using (public.has_role(auth.uid(), 'admin'));
