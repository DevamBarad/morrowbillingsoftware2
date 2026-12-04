-- Morrow / Lumen Billing: Vercel + Supabase PostgreSQL database
-- Run once in Supabase Dashboard -> SQL Editor.
-- The Vercel API accesses this table using SUPABASE_SERVICE_ROLE_KEY server-side only.

create table if not exists public.billing_state (
  id text primary key check (id = 'main'),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.billing_state enable row level security;

-- Keep the previous workspace snapshots for recovery after accidental overwrites.
create table if not exists public.billing_state_history (
  history_id bigint generated always as identity primary key,
  state_id text not null,
  data jsonb not null,
  archived_at timestamptz not null default now()
);

create or replace function public.archive_billing_state_before_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.billing_state_history (state_id, data)
  values (old.id, old.data);
  return new;
end;
$$;

drop trigger if exists billing_state_archive_before_update on public.billing_state;
create trigger billing_state_archive_before_update
before update on public.billing_state
for each row execute function public.archive_billing_state_before_update();

-- No anon/authenticated policies are created intentionally.
-- Do not expose the service-role key in browser JavaScript or NEXT_PUBLIC_* variables.
