-- Profile country for match display (settings > Spotify > IP). Matching logic unchanged.

create type public.country_source as enum ('settings', 'spotify', 'ip');

alter table public.profiles
  add column if not exists country_code char(2)
    check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  add column if not exists country_source public.country_source,
  add column if not exists show_country_on_matches boolean not null default true,
  add column if not exists country_set_by_user boolean not null default false;

comment on column public.profiles.country_code is 'ISO 3166-1 alpha-2; display only, not used for matching.';
comment on column public.profiles.country_source is 'How country_code was last set: settings override, Spotify /me, or IP headers.';
comment on column public.profiles.show_country_on_matches is 'When true, peers in match/chat context may see country_code.';
comment on column public.profiles.country_set_by_user is 'Manual Settings country; blocks Spotify/IP overwrite until user picks automatic.';

-- Authenticated clients: peer country only when matched or connected (no full profile row).
create or replace function public.peer_country_for_match_context(peer_id uuid)
returns table (country_code char(2))
language sql
stable
security definer
set search_path = public
as $$
  select p.country_code
  from public.profiles p
  where p.id = peer_id
    and p.show_country_on_matches = true
    and p.country_code is not null
    and auth.uid() is not null
    and auth.uid() <> p.id
    and (
      exists (
        select 1
        from public.match_suggestions m
        where m.status in ('pending', 'connected')
          and (
            (m.user_a_id = auth.uid() and m.user_b_id = p.id)
            or (m.user_b_id = auth.uid() and m.user_a_id = p.id)
          )
      )
      or exists (
        select 1
        from public.connections c
        where c.active = true
          and (
            (c.user_a_id = auth.uid() and c.user_b_id = p.id)
            or (c.user_b_id = auth.uid() and c.user_a_id = p.id)
          )
      )
    );
$$;

revoke all on function public.peer_country_for_match_context(uuid) from public;
grant execute on function public.peer_country_for_match_context(uuid) to authenticated;