-- Run this once in Supabase Dashboard → SQL Editor.
create table if not exists public.billing_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.billing_state enable row level security;

-- The Vercel API uses the Supabase service-role key on the server only.
-- Do not create public/anon policies for this table.
