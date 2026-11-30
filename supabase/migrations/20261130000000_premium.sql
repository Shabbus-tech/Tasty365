-- Tasty365 — Phase 6: Premium subscriptions and free-plan limits.
-- Purchases are handled by RevenueCat (App Store, Google Play, web). Its webhook calls
-- apply_revenuecat_event() with the service role; clients can only READ their status.
-- Limits below must match FREE_LIMITS in packages/core/src/premium.ts (tested).

create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text check (plan in ('monthly', 'quarterly', 'annual')),
  status text not null check (status in ('active', 'grace_period', 'cancelled', 'expired', 'billing_issue')),
  store text check (store in ('app_store', 'play_store', 'stripe', 'razorpay', 'promotional', 'test')),
  product_id text,
  expires_at timestamptz,
  will_renew boolean not null default false,
  last_event_id text,
  last_event_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
create policy "Users read their own subscription" on public.subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;

-- Raw webhook events, for support and debugging. Server-only.
create table public.subscription_events (
  id text primary key,
  user_id uuid references auth.users (id) on delete cascade,
  event_type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now()
);
alter table public.subscription_events enable row level security;
revoke all on public.subscription_events from anon, authenticated;

-- Premium = an active (or grace-period / cancelled-but-paid-up) subscription that hasn't expired.
create or replace function public.is_premium(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = uid
      and s.status in ('active', 'grace_period', 'cancelled', 'billing_issue')
      and (s.expires_at is null or s.expires_at > now())
  );
$$;
revoke execute on function public.is_premium(uuid) from public, anon;
grant execute on function public.is_premium(uuid) to authenticated, service_role;

-- RevenueCat webhook → subscription state. Idempotent on event id; ignores stale events.
create or replace function public.apply_revenuecat_event(event jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  ev_id text := event ->> 'id';
  ev_type text := event ->> 'type';
  uid uuid;
  ev_at timestamptz := to_timestamp(coalesce((event ->> 'event_timestamp_ms')::bigint, 0) / 1000.0);
  exp_at timestamptz := case when event ? 'expiration_at_ms' and event ->> 'expiration_at_ms' is not null
                             then to_timestamp((event ->> 'expiration_at_ms')::bigint / 1000.0) end;
  product text := event ->> 'product_id';
  new_plan text := case
    when product ilike '%annual%' or product ilike '%year%' then 'annual'
    when product ilike '%quarter%' then 'quarterly'
    when product ilike '%month%' then 'monthly' end;
  new_store text := case upper(coalesce(event ->> 'store', ''))
    when 'APP_STORE' then 'app_store' when 'MAC_APP_STORE' then 'app_store'
    when 'PLAY_STORE' then 'play_store' when 'STRIPE' then 'stripe'
    when 'RC_BILLING' then 'stripe' when 'PROMOTIONAL' then 'promotional' else null end;
  new_status text;
  renew boolean;
begin
  if ev_id is null or ev_type is null then
    raise exception 'event id and type are required';
  end if;
  begin
    uid := (event ->> 'app_user_id')::uuid;
  exception when invalid_text_representation then
    return 'ignored: app_user_id is not a Tasty365 user id';
  end;
  if not exists (select 1 from auth.users where id = uid) then
    return 'ignored: unknown user';
  end if;

  insert into public.subscription_events (id, user_id, event_type, payload)
  values (ev_id, uid, ev_type, event)
  on conflict (id) do nothing;
  if not found then
    return 'duplicate';
  end if;

  if ev_type = 'TEST' then
    return 'test event recorded';
  end if;

  select case ev_type
      when 'INITIAL_PURCHASE' then 'active'
      when 'RENEWAL' then 'active'
      when 'UNCANCELLATION' then 'active'
      when 'PRODUCT_CHANGE' then 'active'
      when 'NON_RENEWING_PURCHASE' then 'active'
      when 'SUBSCRIPTION_EXTENDED' then 'active'
      when 'TEMPORARY_ENTITLEMENT_GRANT' then 'active'
      when 'CANCELLATION' then 'cancelled'
      when 'BILLING_ISSUE' then 'billing_issue'
      when 'EXPIRATION' then 'expired'
      when 'SUBSCRIPTION_PAUSED' then 'expired'
      else null end,
    ev_type in ('INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION', 'PRODUCT_CHANGE', 'SUBSCRIPTION_EXTENDED')
  into new_status, renew;

  if new_status is null then
    return 'ignored: ' || ev_type;
  end if;

  insert into public.subscriptions as s (user_id, plan, status, store, product_id, expires_at, will_renew, last_event_id, last_event_at, updated_at)
  values (uid, new_plan, new_status, new_store, product, exp_at, renew, ev_id, ev_at, now())
  on conflict (user_id) do update set
    plan = coalesce(excluded.plan, s.plan),
    status = excluded.status,
    store = coalesce(excluded.store, s.store),
    product_id = coalesce(excluded.product_id, s.product_id),
    expires_at = coalesce(excluded.expires_at, s.expires_at),
    will_renew = excluded.will_renew,
    last_event_id = excluded.last_event_id,
    last_event_at = excluded.last_event_at,
    updated_at = now()
  -- Webhooks can arrive out of order: never let an older event overwrite a newer one.
  where s.last_event_at is null or excluded.last_event_at >= s.last_event_at;

  return 'applied: ' || new_status;
end;
$$;
revoke execute on function public.apply_revenuecat_event(jsonb) from public, anon, authenticated;
grant execute on function public.apply_revenuecat_event(jsonb) to service_role;

-- Free-plan limits, enforced in the database. ---------------------------------
-- Saved recipes: free plan keeps at most 10.
create or replace function public.saved_recipe_count(uid uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$ select count(*)::int from public.saved_recipes where user_id = uid; $$;
revoke execute on function public.saved_recipe_count(uuid) from public, anon;
grant execute on function public.saved_recipe_count(uuid) to authenticated;

drop policy "Users save recipes for themselves" on public.saved_recipes;
create policy "Users save recipes for themselves (free plan: up to 10)" on public.saved_recipes
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and ((select public.is_premium()) or public.saved_recipe_count((select auth.uid())) < 10)
  );

-- Meal plan: free plan can plan up to today + 2 days (India time).
drop policy "Users add to their plan" on public.meal_plan_entries;
create policy "Users add to their plan (free plan: up to 2 days ahead)" on public.meal_plan_entries
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and ((select public.is_premium()) or plan_date <= (now() at time zone 'Asia/Kolkata')::date + 2)
  );

-- Premium waitlist (demand validation before payments go live). -------------
create table public.premium_waitlist (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  plan text check (plan in ('monthly', 'quarterly', 'annual')),
  source text check (char_length(source) <= 40),
  created_at timestamptz not null default now()
);
alter table public.premium_waitlist enable row level security;
create policy "Users see their waitlist entry" on public.premium_waitlist
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users join the waitlist" on public.premium_waitlist
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users change their waitlist choice" on public.premium_waitlist
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.premium_waitlist from anon, authenticated;
grant select on public.premium_waitlist to authenticated;
grant insert (plan, source) on public.premium_waitlist to authenticated;
grant update (plan, source) on public.premium_waitlist to authenticated;
