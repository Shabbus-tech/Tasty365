-- Tasty365 — Saved recipe collections ("Weeknight dinners", "Tiffin ideas"…).
-- A collection groups recipes the user has saved. Unsaving a recipe removes it from
-- every collection (the item references saved_recipes), so collections can never
-- hold more recipes than the user's plan lets them save.

create table public.recipe_collections (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40 and name = btrim(name)),
  created_at timestamptz not null default now()
);
-- One "Tiffin" per user, whatever the letter case.
create unique index recipe_collections_user_name on public.recipe_collections (user_id, lower(name));

create table public.recipe_collection_items (
  collection_id bigint not null references public.recipe_collections (id) on delete cascade,
  user_id uuid not null default auth.uid(),
  recipe_slug text not null,
  created_at timestamptz not null default now(),
  primary key (collection_id, recipe_slug),
  foreign key (user_id, recipe_slug) references public.saved_recipes (user_id, recipe_slug) on delete cascade
);
create index recipe_collection_items_user on public.recipe_collection_items (user_id, recipe_slug);

alter table public.recipe_collections enable row level security;
alter table public.recipe_collection_items enable row level security;

-- At most 50 collections per person (a sanity cap, not a plan limit).
create or replace function public.recipe_collection_count(uid uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$ select count(*)::int from public.recipe_collections where user_id = uid; $$;
revoke execute on function public.recipe_collection_count(uuid) from public, anon;
grant execute on function public.recipe_collection_count(uuid) to authenticated;

create policy "Users read their collections" on public.recipe_collections
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users create collections (up to 50)" on public.recipe_collections
  for insert to authenticated with check (
    (select auth.uid()) = user_id and public.recipe_collection_count((select auth.uid())) < 50
  );
create policy "Users rename their collections" on public.recipe_collections
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their collections" on public.recipe_collections
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users read their collection items" on public.recipe_collection_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add saved recipes to their own collections" on public.recipe_collection_items
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.recipe_collections c where c.id = collection_id and c.user_id = (select auth.uid()))
  );
create policy "Users remove recipes from their collections" on public.recipe_collection_items
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.recipe_collections from anon, authenticated;
grant select, insert (name), delete on public.recipe_collections to authenticated;
grant update (name) on public.recipe_collections to authenticated;
revoke all on public.recipe_collection_items from anon, authenticated;
grant select, insert (collection_id, recipe_slug), delete on public.recipe_collection_items to authenticated;
