-- Premium video (allowlist + optional Stripe later)

alter table public.profiles
  add column if not exists is_premium boolean not null default false,
  add column if not exists account_email text;

comment on column public.profiles.account_email is
  'Optional contact email for PREMIUM_ALLOWLIST matching; set in Settings.';

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text not null default 'inactive'
    check (status in ('inactive', 'active', 'past_due', 'canceled', 'trialing')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subscriptions_profile_id_unique unique (profile_id)
);

alter table public.subscriptions enable row level security;

create policy subscriptions_select_own on public.subscriptions
  for select using (profile_id = auth.uid());