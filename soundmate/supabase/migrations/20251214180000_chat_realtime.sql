-- Fam.FM Phase 2: chat realtime + connection integrity

-- Stream new rows to Supabase Realtime (postgres_changes)
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception
  when duplicate_object then null;
end $$;

-- One active thread per listener pair
create unique index if not exists connections_active_pair_uidx
  on public.connections (user_a_id, user_b_id)
  where active = true;

comment on index public.connections_active_pair_uidx is
  'At most one active connection per ordered listener pair';