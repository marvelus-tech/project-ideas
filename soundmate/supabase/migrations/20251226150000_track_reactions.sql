create table public.track_reactions (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.connections (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  track_id text not null,
  track_name text,
  artist_name text,
  reaction text not null check (reaction in ('save', 'fire', 'put_me_on')),
  created_at timestamptz not null default now(),
  constraint track_reactions_unique unique (connection_id, sender_id, track_id, reaction)
);

create index track_reactions_connection_created_idx
  on public.track_reactions (connection_id, created_at desc);

alter table public.track_reactions enable row level security;

create policy track_reactions_select_participant on public.track_reactions
  for select using (
    exists (
      select 1 from public.connections c
      where c.id = connection_id
        and (c.user_a_id = auth.uid() or c.user_b_id = auth.uid())
    )
  );

create policy track_reactions_insert_participant on public.track_reactions
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.connections c
      where c.id = connection_id
        and c.active = true
        and (c.user_a_id = auth.uid() or c.user_b_id = auth.uid())
    )
  );

create policy track_reactions_delete_own on public.track_reactions
  for delete using (
    sender_id = auth.uid()
    and exists (
      select 1 from public.connections c
      where c.id = connection_id
        and c.active = true
        and (c.user_a_id = auth.uid() or c.user_b_id = auth.uid())
    )
  );

create table public.near_miss_dismissals (
  user_id uuid not null references public.profiles (id) on delete cascade,
  peer_id uuid not null references public.profiles (id) on delete cascade,
  track_id text not null,
  dismissed_at timestamptz not null default now(),
  primary key (user_id, peer_id, track_id)
);

alter table public.near_miss_dismissals enable row level security;

create policy near_miss_dismissals_select_own on public.near_miss_dismissals
  for select using (user_id = auth.uid());

create policy near_miss_dismissals_insert_own on public.near_miss_dismissals
  for insert with check (user_id = auth.uid());