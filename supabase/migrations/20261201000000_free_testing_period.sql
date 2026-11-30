-- Free testing period: while everyone_premium is on, every signed-in user gets Premium
-- (no saved-recipe or plan-ahead limits) and the apps unlock all features.
--
-- Turn it off at launch (Supabase → SQL Editor):
--   update public.app_settings set everyone_premium = false;

create table public.app_settings (
  id boolean primary key default true check (id),          -- exactly one row
  everyone_premium boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.app_settings (id, everyone_premium) values (true, true);

alter table public.app_settings enable row level security;
create policy "Anyone can read app settings" on public.app_settings
  for select to anon, authenticated using (true);
revoke all on public.app_settings from anon, authenticated;
grant select on public.app_settings to anon, authenticated;
-- No insert/update/delete grants: only the dashboard (postgres) can change settings.

create or replace function public.is_premium(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select a.everyone_premium from public.app_settings a), false)
    or exists (
      select 1 from public.subscriptions s
      where s.user_id = uid
        and s.status in ('active', 'grace_period', 'cancelled', 'billing_issue')
        and (s.expires_at is null or s.expires_at > now())
    );
$$;
revoke execute on function public.is_premium(uuid) from public, anon;
grant execute on function public.is_premium(uuid) to authenticated, service_role;
