create table public.track_liner_notes (
  track_id text primary key,
  isrc text,
  musicbrainz_recording_id text,
  wikidata_id text,
  cards jsonb not null default '[]'::jsonb,
  status text not null default 'ready' check (status in ('ready', 'empty', 'error')),
  refreshed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.track_liner_notes enable row level security;