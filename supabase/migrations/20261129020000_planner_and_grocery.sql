-- Tasty365 — Phase 4: weekly meal plan and grocery list state.
-- The grocery list itself is computed from the plan; only ticks and custom items are stored.

create table public.meal_plan_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_date date not null,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  recipe_slug text not null check (recipe_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(recipe_slug) <= 80),
  servings smallint not null check (servings between 1 and 20),
  created_at timestamptz not null default now(),
  unique (user_id, plan_date, meal_type, recipe_slug)
);

create index meal_plan_entries_user_date on public.meal_plan_entries (user_id, plan_date);

alter table public.meal_plan_entries enable row level security;

create policy "Users read their plan" on public.meal_plan_entries
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add to their plan" on public.meal_plan_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users change servings in their plan" on public.meal_plan_entries
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users remove from their plan" on public.meal_plan_entries
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.meal_plan_entries from anon, authenticated;
grant select, delete on public.meal_plan_entries to authenticated;
grant insert (plan_date, meal_type, recipe_slug, servings) on public.meal_plan_entries to authenticated;
grant update (servings) on public.meal_plan_entries to authenticated;

create table public.grocery_items (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Weeks run Monday to Sunday.
  week_start date not null check (extract(isodow from week_start) = 1),
  -- An ingredient id from the recipe catalogue, or "custom-…" for items the user typed.
  item_key text not null check (item_key ~ '^([a-z0-9_]+|custom-[a-z0-9-]+)$' and char_length(item_key) <= 80),
  custom_label text check (char_length(custom_label) between 1 and 80),
  checked boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, week_start, item_key),
  constraint custom_items_have_labels check ((item_key like 'custom-%') = (custom_label is not null))
);

alter table public.grocery_items enable row level security;

create policy "Users read their grocery items" on public.grocery_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add grocery items" on public.grocery_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users tick grocery items" on public.grocery_items
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users remove grocery items" on public.grocery_items
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.grocery_items from anon, authenticated;
grant select, delete on public.grocery_items to authenticated;
grant insert (week_start, item_key, custom_label, checked) on public.grocery_items to authenticated;
grant update (checked) on public.grocery_items to authenticated;
