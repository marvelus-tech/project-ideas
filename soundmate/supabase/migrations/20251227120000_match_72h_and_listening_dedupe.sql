-- 72h pending-match connect window; prevent duplicate listening rows on cron overlap.

delete from public.listening_events a
using public.listening_events b
where a.id > b.id
  and a.user_id = b.user_id
  and a.track_id = b.track_id
  and a.played_at = b.played_at;

create unique index if not exists listening_events_user_track_played_uidx
  on public.listening_events (user_id, track_id, played_at);

-- Extend active pending suggestions to overlap + 72h (was overlap + 24h).
update public.match_suggestions
set expires_at = overlap_at + interval '72 hours'
where status = 'pending'
  and overlap_at is not null
  and (
    expires_at is null
    or expires_at < overlap_at + interval '72 hours'
  );

-- Re-open rows that expired under the old 24h window but are still inside 72h.
update public.match_suggestions m
set
  expires_at = m.overlap_at + interval '72 hours',
  status = case
    when m.user_a_status = 'accepted' and m.user_b_status = 'accepted' then 'connected'
    else 'pending'
  end,
  track_name = coalesce(
    m.track_name,
  (
      select le.track_name
      from public.listening_events le
      where le.track_id = m.track_id
        and le.user_id in (m.user_a_id, m.user_b_id)
      order by le.played_at desc
      limit 1
    )
  ),
  artist_name = coalesce(
    m.artist_name,
    (
      select le.artist_name
      from public.listening_events le
      where le.track_id = m.track_id
        and le.user_id in (m.user_a_id, m.user_b_id)
      order by le.played_at desc
      limit 1
    )
  ),
  album_art_url = coalesce(
    m.album_art_url,
    (
      select le.album_art_url
      from public.listening_events le
      where le.track_id = m.track_id
        and le.user_id in (m.user_a_id, m.user_b_id)
      order by le.played_at desc
      limit 1
    )
  )
where m.status = 'expired'
  and m.overlap_at is not null
  and m.overlap_at + interval '72 hours' > now()
  and m.user_a_status <> 'declined'
  and m.user_b_status <> 'declined';

comment on column public.match_suggestions.expires_at is
  'overlap_at + 72h connect window; display metadata cleared when expired';