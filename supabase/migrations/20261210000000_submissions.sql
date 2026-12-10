create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  form text not null default 'contact',
  name text,
  email text not null,
  message text not null,
  status text not null check (status in ('accepted', 'blocked')),
  cleantalk_codes text,
  cleantalk_comment text,
  cleantalk_request_id text,
  cleantalk_skipped boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.submissions enable row level security;
-- No insert policy for anon on purpose: rows come only through the check-and-save Edge Function (service role).
