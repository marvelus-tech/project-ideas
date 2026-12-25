-- 24h connection listening feed: explicit opt-in sharing preference.
-- Default false: new and existing users share nothing until they opt in.

alter table public.profiles
  add column if not exists share_24h_feed boolean not null default false,
  add column if not exists share_24h_feed_consented_at timestamptz,
  add column if not exists share_24h_feed_prompted_at timestamptz;

comment on column public.profiles.share_24h_feed is
  'When true, active connections may see this user''s last 24h of listening_events. Default false; set true only by explicit opt-in.';
comment on column public.profiles.share_24h_feed_consented_at is
  'When the user last explicitly opted in to sharing their 24h plays with connections.';
comment on column public.profiles.share_24h_feed_prompted_at is
  'When the one-time sign-up / existing-user consent step was answered or dismissed. Null = not yet shown.';

create index if not exists listening_events_user_played_idx
  on public.listening_events (user_id, played_at desc);