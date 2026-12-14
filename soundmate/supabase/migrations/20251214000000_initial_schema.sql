-- Soundmate MVP schema

create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  spotify_user_id text unique not null,
  display_name text not null,
  avatar_url text,
  bio text,
  matching_enabled boolean not null default true,
  spotify_access_token text,
  spotify_refresh_token text,
  spotify_token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.listening_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  track_id text not null,
  track_name text,
  artist_name text,
  album_art_url text,
  played_at timestamptz not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days')
);

create index listening_events_track_id_created_at_idx
  on public.listening_events (track_id, created_at desc);

create index listening_events_user_id_created_at_idx
  on public.listening_events (user_id, created_at desc);

create table public.match_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_a_id uuid not null references public.profiles (id) on delete cascade,
  user_b_id uuid not null references public.profiles (id) on delete cascade,
  track_id text not null,
  track_name text,
  artist_name text,
  album_art_url text,
  user_a_status text not null default 'pending'
    check (user_a_status in ('pending', 'accepted', 'declined')),
  user_b_status text not null default 'pending'
    check (user_b_status in ('pending', 'accepted', 'declined')),
  status text not null default 'pending'
    check (status in ('pending', 'connected', 'declined', 'expired')),
  created_at timestamptz not null default now(),
  constraint match_suggestions_user_order check (user_a_id < user_b_id),
  constraint match_suggestions_unique_pair_track unique (user_a_id, user_b_id, track_id)
);

create index match_suggestions_user_a_idx on public.match_suggestions (user_a_id, created_at desc);
create index match_suggestions_user_b_idx on public.match_suggestions (user_b_id, created_at desc);
create index match_suggestions_track_id_idx on public.match_suggestions (track_id);

create table public.connections (
  id uuid primary key default gen_random_uuid(),
  user_a_id uuid not null references public.profiles (id) on delete cascade,
  user_b_id uuid not null references public.profiles (id) on delete cascade,
  match_suggestion_id uuid references public.match_suggestions (id) on delete set null,
  active boolean not null default true,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  constraint connections_user_order check (user_a_id < user_b_id)
);

create index connections_users_idx on public.connections (user_a_id, user_b_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.connections (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) <= 2000),
  created_at timestamptz not null default now()
);

create index messages_connection_created_idx
  on public.messages (connection_id, created_at asc);

-- RLS
alter table public.profiles enable row level security;
alter table public.listening_events enable row level security;
alter table public.match_suggestions enable row level security;
alter table public.connections enable row level security;
alter table public.messages enable row level security;

-- Profiles: users read own row; updates via service role in app
create policy profiles_select_own on public.profiles
  for select using (id = auth.uid());

create policy profiles_update_own on public.profiles
  for update using (id = auth.uid());

-- Listening events: own rows only
create policy listening_events_select_own on public.listening_events
  for select using (user_id = auth.uid());

create policy listening_events_insert_own on public.listening_events
  for insert with check (user_id = auth.uid());

create policy listening_events_delete_own on public.listening_events
  for delete using (user_id = auth.uid());

-- Match suggestions: participants can read
create policy match_suggestions_select_participant on public.match_suggestions
  for select using (auth.uid() = user_a_id or auth.uid() = user_b_id);

-- Connections: participants
create policy connections_select_participant on public.connections
  for select using (auth.uid() = user_a_id or auth.uid() = user_b_id);

-- Messages: connection participants
create policy messages_select_participant on public.messages
  for select using (
    exists (
      select 1 from public.connections c
      where c.id = connection_id
        and (c.user_a_id = auth.uid() or c.user_b_id = auth.uid())
    )
  );

create policy messages_insert_participant on public.messages
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.connections c
      where c.id = connection_id
        and c.active = true
        and (c.user_a_id = auth.uid() or c.user_b_id = auth.uid())
    )
  );

comment on table public.listening_events is 'Ephemeral playback snapshots; expires_at default 7 days';