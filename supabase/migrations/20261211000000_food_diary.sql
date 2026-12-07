-- Tasty365 — Food diary: what the user actually ate, by day and meal.
-- An entry is either one of our recipes (nutrition is worked out from the recipe, never stored
-- or typed in) or a short note of something else ("2 rotis from the canteen"), which has no
-- nutrition numbers. Owner-only (RLS). Meal types must match MEAL_TYPES in packages/core (sync-tested).

create table public.food_diary_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entry_date date not null,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  recipe_slug text check (recipe_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(recipe_slug) <= 80),
  custom_label text check (char_length(custom_label) between 1 and 80 and custom_label = btrim(custom_label)),
  servings numeric(4, 2) not null default 1 check (servings between 0.25 and 10),
  created_at timestamptz not null default now(),
  constraint diary_entry_is_recipe_or_note check ((recipe_slug is null) <> (custom_label is null)),
  -- No logging far into the future (one day ahead allows for time zones).
  constraint diary_entry_date_sane check (entry_date between date '2020-01-01' and (now() at time zone 'Asia/Kolkata')::date + 1)
);
create index food_diary_entries_user_date on public.food_diary_entries (user_id, entry_date);

alter table public.food_diary_entries enable row level security;

-- At most 40 entries per day (a sanity cap, not a plan limit).
create or replace function public.food_diary_day_count(uid uuid, d date)
returns integer
language sql
stable
security definer
set search_path = ''
as $$ select count(*)::int from public.food_diary_entries where user_id = uid and entry_date = d; $$;
revoke execute on function public.food_diary_day_count(uuid, date) from public, anon;
grant execute on function public.food_diary_day_count(uuid, date) to authenticated;

create policy "Users read their food diary" on public.food_diary_entries
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add to their food diary (up to 40 a day)" on public.food_diary_entries
  for insert to authenticated with check (
    (select auth.uid()) = user_id and public.food_diary_day_count((select auth.uid()), entry_date) < 40
  );
create policy "Users change servings in their food diary" on public.food_diary_entries
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users remove food diary entries" on public.food_diary_entries
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.food_diary_entries from anon, authenticated;
grant select, delete on public.food_diary_entries to authenticated;
grant insert (entry_date, meal_type, recipe_slug, custom_label, servings) on public.food_diary_entries to authenticated;
grant update (servings) on public.food_diary_entries to authenticated;
