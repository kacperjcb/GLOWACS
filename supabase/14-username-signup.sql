begin;

create table if not exists public.glowacs_signup_budget (
  singleton boolean primary key check (singleton),
  started_at timestamptz not null,
  attempts integer not null check (attempts > 0)
);

alter table public.glowacs_signup_budget enable row level security;
revoke all on table public.glowacs_signup_budget from public, anon, authenticated;
grant select, insert, update on table public.glowacs_signup_budget to service_role;

create or replace function public.glowacs_reserve_signup()
returns boolean
language sql
set search_path = ''
as $$
  with reservation as (
    insert into public.glowacs_signup_budget as budget (singleton, started_at, attempts)
    values (true, statement_timestamp(), 1)
    on conflict (singleton) do update
      set started_at = case
        when budget.started_at <= excluded.started_at - interval '10 minutes' then excluded.started_at
        else budget.started_at
      end,
      attempts = case
        when budget.started_at <= excluded.started_at - interval '10 minutes' then 1
        else budget.attempts + 1
      end
      where budget.started_at <= excluded.started_at - interval '10 minutes' or budget.attempts < 80
      returning 1
  )
  select exists (select 1 from reservation);
$$;

revoke all on function public.glowacs_reserve_signup() from public, anon, authenticated;
grant execute on function public.glowacs_reserve_signup() to service_role;

commit;
