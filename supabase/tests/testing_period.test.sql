\set ON_ERROR_STOP on
\set QUIET on
-- Free testing period: everyone_premium lifts the free limits for every user.

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000f1', 'tester@example.com');
update public.app_settings set everyone_premium = true;

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f1"}', true) \g /dev/null
do $$ begin
  if not public.is_premium() then raise exception 'FAIL: everyone is Premium during the testing period'; end if;
end $$;
-- More than 10 saves and planning a month ahead are allowed.
insert into public.saved_recipes (user_id, recipe_slug)
  select '00000000-0000-0000-0000-0000000000f1', 'recipe-' || g from generate_series(1, 12) g;
insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings)
  values ((now() at time zone 'Asia/Kolkata')::date + 30, 'lunch', 'rajma', 2);
-- Users can read the setting but never change it.
do $$ begin
  if not (select everyone_premium from public.app_settings) then raise exception 'FAIL: setting readable'; end if;
end $$;
do $$ begin
  update public.app_settings set everyone_premium = false;
  raise exception 'FAIL: users must not change app settings';
exception when insufficient_privilege then null; end $$;
rollback;

-- Signed-out visitors can read the setting (the apps unlock features from it).
begin;
set local role anon;
do $$ begin
  if not (select everyone_premium from public.app_settings) then raise exception 'FAIL: anon can read setting'; end if;
end $$;
rollback;

-- Switched off, the normal free limits apply again.
update public.app_settings set everyone_premium = false;
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f1"}', true) \g /dev/null
do $$ begin
  if public.is_premium() then raise exception 'FAIL: limits return when the testing period ends'; end if;
end $$;
rollback;
\echo testing_period.test.sql: all assertions passed
