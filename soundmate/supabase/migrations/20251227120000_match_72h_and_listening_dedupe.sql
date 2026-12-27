-- 72h pending-match connect window; prevent duplicate listening rows on cron overlap.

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
update public.match_suggestions
set status = 'pending'
where status = 'expired'
  and overlap_at is not null
  and overlap_at + interval '72 hours' > now()
  and user_a_status <> 'declined'
  and user_b_status <> 'declined';

comment on column public.match_suggestions.expires_at is
  'overlap_at + 72h connect window; display metadata cleared when expired';