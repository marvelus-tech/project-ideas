-- Spotify compliance: listening_events default retention 24h (was 7 days).

alter table public.listening_events
  alter column expires_at set default (now() + interval '24 hours');

-- Cap legacy rows that inherited the old default.
update public.listening_events
set expires_at = least(expires_at, created_at + interval '24 hours')
where expires_at > created_at + interval '24 hours';

create index if not exists listening_events_expires_at_idx
  on public.listening_events (expires_at);

comment on table public.listening_events is 'Ephemeral playback snapshots; expires_at default 24 hours';