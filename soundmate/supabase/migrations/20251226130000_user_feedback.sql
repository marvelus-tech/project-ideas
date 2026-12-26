create table public.user_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  category text not null check (category in ('bug', 'idea', 'love')),
  message text not null check (char_length(message) between 1 and 1000),
  reply_email text,
  page_path text,
  track_id text,
  ip_hash text,
  user_agent text,
  status text not null default 'new' check (status in ('new', 'reviewed', 'done')),
  created_at timestamptz not null default now()
);

alter table public.user_feedback enable row level security;

create policy user_feedback_insert_anyone on public.user_feedback
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());