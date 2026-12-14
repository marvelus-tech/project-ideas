-- Fam.FM: 24h connect window per shared listen

alter table public.match_suggestions
  add column if not exists overlap_at timestamptz,
  add column if not exists expires_at timestamptz;

create index if not exists match_suggestions_expires_pending_idx
  on public.match_suggestions (expires_at)
  where status = 'pending';

comment on column public.match_suggestions.overlap_at is
  'Latest played_at of the two listeners for this track when matched';
comment on column public.match_suggestions.expires_at is
  'overlap_at + match window; accept declined after this time';