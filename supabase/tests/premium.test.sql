\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'free@example.com'),
  ('00000000-0000-0000-0000-0000000000e2', 'paid@example.com');

-- These tests cover normal (paid) operation; the free testing period is tested separately.
update public.app_settings set everyone_premium = false;

-- ---------- free user: limits ----------
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1"}', true) \g /dev/null
do $$ begin
  assert not public.is_premium(), 'new users are free';
  for i in 1..10 loop
    insert into public.saved_recipes (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000e1', 'recipe-' || i);
  end loop;
end $$;
do $$ begin
  insert into public.saved_recipes (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000e1', 'recipe-11');
  raise exception 'FAIL: free users must not save more than 10 recipes';
exception when insufficient_privilege then null; end $$;

insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings)
  values ((now() at time zone 'Asia/Kolkata')::date + 2, 'lunch', 'rajma', 2);
do $$ begin
  insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings)
    values ((now() at time zone 'Asia/Kolkata')::date + 3, 'lunch', 'rajma', 2);
  raise exception 'FAIL: free users must not plan more than 2 days ahead';
exception when insufficient_privilege then null; end $$;

do $$ begin
  insert into public.subscriptions (user_id, status) values ('00000000-0000-0000-0000-0000000000e1', 'active');
  raise exception 'FAIL: users must not grant themselves Premium';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.apply_revenuecat_event('{"id":"x","type":"INITIAL_PURCHASE","app_user_id":"00000000-0000-0000-0000-0000000000e1"}');
  raise exception 'FAIL: users must not call the webhook function';
exception when insufficient_privilege then null; end $$;

-- The exact statements PostgREST runs for the app's upsert: join, then switch plan.
insert into public.premium_waitlist (plan, source) values ('annual', 'paywall')
  on conflict (user_id) do update set plan = excluded.plan, source = excluded.source;
insert into public.premium_waitlist (plan, source) values ('monthly', 'premium_page')
  on conflict (user_id) do update set plan = excluded.plan, source = excluded.source;
do $$ begin
  if (select plan from public.premium_waitlist) <> 'monthly' then raise exception 'FAIL: switching the waitlist plan'; end if;
end $$;
do $$ begin
  insert into public.premium_waitlist (user_id, plan, source) values ('00000000-0000-0000-0000-0000000000e1', 'annual', 'x')
    on conflict (user_id) do update set plan = excluded.plan;
  raise exception 'FAIL: clients must not send user_id (only plan and source are granted)';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.premium_waitlist (user_id, plan) values ('00000000-0000-0000-0000-0000000000e2', 'monthly');
  raise exception 'FAIL: joining the waitlist for someone else must be denied';
exception when insufficient_privilege then null; end $$;
commit;

-- ---------- webhook events (service role) ----------
begin;
set local role service_role;
do $$
declare r text;
begin
  r := public.apply_revenuecat_event('{"id":"ev1","type":"INITIAL_PURCHASE","app_user_id":"00000000-0000-0000-0000-0000000000e2","product_id":"tasty365_premium_annual","store":"PLAY_STORE","event_timestamp_ms":1764500000000,"expiration_at_ms":4102444800000}');
  assert r = 'applied: active', r;
  assert public.is_premium('00000000-0000-0000-0000-0000000000e2'), 'purchase makes the user premium';
  assert (select plan from public.subscriptions where user_id = '00000000-0000-0000-0000-0000000000e2') = 'annual', 'plan mapped from product id';
  assert (select store from public.subscriptions where user_id = '00000000-0000-0000-0000-0000000000e2') = 'play_store', 'store mapped';

  r := public.apply_revenuecat_event('{"id":"ev1","type":"INITIAL_PURCHASE","app_user_id":"00000000-0000-0000-0000-0000000000e2"}');
  assert r = 'duplicate', 'same event twice is ignored: ' || r;

  -- An older cancellation arriving late must not override the newer purchase.
  r := public.apply_revenuecat_event('{"id":"ev0","type":"CANCELLATION","app_user_id":"00000000-0000-0000-0000-0000000000e2","event_timestamp_ms":1764400000000}');
  assert (select status from public.subscriptions where user_id = '00000000-0000-0000-0000-0000000000e2') = 'active', 'stale event ignored';

  -- Cancelled but paid up: still premium until expiry.
  r := public.apply_revenuecat_event('{"id":"ev2","type":"CANCELLATION","app_user_id":"00000000-0000-0000-0000-0000000000e2","event_timestamp_ms":1764600000000}');
  assert r = 'applied: cancelled', r;
  assert public.is_premium('00000000-0000-0000-0000-0000000000e2'), 'cancelled users keep Premium until the period ends';
  assert not (select will_renew from public.subscriptions where user_id = '00000000-0000-0000-0000-0000000000e2'), 'no renewal after cancellation';

  r := public.apply_revenuecat_event('{"id":"ev3","type":"EXPIRATION","app_user_id":"00000000-0000-0000-0000-0000000000e2","event_timestamp_ms":1764700000000}');
  assert not public.is_premium('00000000-0000-0000-0000-0000000000e2'), 'expiration ends Premium';

  r := public.apply_revenuecat_event('{"id":"ev4","type":"RENEWAL","app_user_id":"00000000-0000-0000-0000-0000000000e2","event_timestamp_ms":1764800000000,"expiration_at_ms":1000}');
  assert not public.is_premium('00000000-0000-0000-0000-0000000000e2'), 'an active row past its expiry date is not Premium';

  r := public.apply_revenuecat_event('{"id":"ev5","type":"INITIAL_PURCHASE","app_user_id":"$RCAnonymousID:abc"}');
  assert r like 'ignored:%', 'anonymous RevenueCat ids are ignored: ' || r;
  r := public.apply_revenuecat_event('{"id":"ev6","type":"INITIAL_PURCHASE","app_user_id":"00000000-0000-0000-0000-00000000dead"}');
  assert r = 'ignored: unknown user', r;
  r := public.apply_revenuecat_event('{"id":"ev7","type":"TEST","app_user_id":"00000000-0000-0000-0000-0000000000e2"}');
  assert r = 'test event recorded', r;

  -- Premium again for the limit checks below.
  r := public.apply_revenuecat_event('{"id":"ev8","type":"RENEWAL","app_user_id":"00000000-0000-0000-0000-0000000000e2","product_id":"tasty365_premium_monthly","event_timestamp_ms":1764900000000,"expiration_at_ms":4102444800000}');
  assert public.is_premium('00000000-0000-0000-0000-0000000000e2'), 'renewal restores Premium';
end $$;
commit;

-- ---------- premium user: no limits; can read only own subscription ----------
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e2"}', true) \g /dev/null
do $$ begin
  for i in 1..15 loop
    insert into public.saved_recipes (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000e2', 'recipe-' || i);
  end loop;
  insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings)
    values ((now() at time zone 'Asia/Kolkata')::date + 20, 'dinner', 'rajma', 2);
  assert (select count(*) from public.subscriptions) = 1, 'sees own subscription only';
  assert public.is_premium(), 'is_premium() uses the caller by default';
end $$;
do $$ begin
  update public.subscriptions set expires_at = '2100-01-01';
  raise exception 'FAIL: users must not edit their subscription';
exception when insufficient_privilege then null; end $$;
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1"}', true) \g /dev/null
do $$ begin
  assert (select count(*) from public.subscriptions) = 0, 'free user cannot see others'' subscriptions';
end $$;
commit;

begin;
set local role anon;
do $$ begin
  perform public.is_premium();
  raise exception 'FAIL: anon must not call is_premium';
exception when insufficient_privilege then null; end $$;
commit;

delete from auth.users where id = '00000000-0000-0000-0000-0000000000e2';
do $$ begin
  assert not exists (select 1 from public.subscriptions where user_id = '00000000-0000-0000-0000-0000000000e2'), 'subscription cascades';
  assert not exists (select 1 from public.subscription_events where user_id = '00000000-0000-0000-0000-0000000000e2'), 'events cascade';
end $$;

\echo 'premium.test.sql: all assertions passed'
