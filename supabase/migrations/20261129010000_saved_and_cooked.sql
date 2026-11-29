-- Tasty365 — Phase 3: saved recipes and "I cooked this" log.
-- Recipes are version-controlled content (packages/content), referenced here by slug.

create table public.saved_recipes (
  user_id uuid not null references auth.users (id) on delete cascade,
  recipe_slug text not null check (recipe_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(recipe_slug) <= 80),
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_slug)
);

alter table public.saved_recipes enable row level security;

create policy "Users read their saved recipes" on public.saved_recipes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users save recipes for themselves" on public.saved_recipes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users unsave their recipes" on public.saved_recipes
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.saved_recipes from anon, authenticated;
grant select, insert, delete on public.saved_recipes to authenticated;

-- North Star metric: weekly recipes cooked.
create table public.cooked_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  recipe_slug text not null check (recipe_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(recipe_slug) <= 80),
  cooked_on date not null default current_date,
  rating smallint check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  unique (user_id, recipe_slug, cooked_on)
);

create index cooked_log_user_date on public.cooked_log (user_id, cooked_on desc);

alter table public.cooked_log enable row level security;

create policy "Users read their cooking log" on public.cooked_log
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users log their own cooking" on public.cooked_log
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users rate their own cooking" on public.cooked_log
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users remove their own cooking entries" on public.cooked_log
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.cooked_log from anon, authenticated;
grant select, insert (recipe_slug, cooked_on, rating), delete on public.cooked_log to authenticated;
grant update (rating) on public.cooked_log to authenticated;
