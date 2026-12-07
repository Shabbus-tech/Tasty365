-- Tasty365 — Family profiles: the people the account holder cooks for.
-- Each member's diet, allergies and dislikes are applied together with the account holder's,
-- so suggestions suit everyone at the table. Owner-only (RLS). Allergy data needs consent
-- (DPDP Act 2023), given by the account holder on the member's behalf.
-- Diet and allergen lists must match USER_DIETS and ALLERGENS in packages/core (sync-tested).

create table public.household_members (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40 and name = btrim(name)),
  diets text[] not null default '{}'
    check (diets <@ array['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference']),
  allergies text[] not null default '{}'
    check (allergies <@ array['dairy', 'peanuts', 'tree_nuts', 'eggs', 'fish', 'shellfish', 'soy', 'gluten', 'sesame', 'mustard']),
  custom_allergies text[] not null default '{}' check (cardinality(custom_allergies) <= 20),
  disliked_ingredients text[] not null default '{}' check (cardinality(disliked_ingredients) <= 50),
  -- Switch a member off (away this week) without deleting them.
  included boolean not null default true,
  allergy_data_consent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint member_allergy_data_requires_consent check (
    (cardinality(allergies) = 0 and cardinality(custom_allergies) = 0) or allergy_data_consent_at is not null
  )
);
create unique index household_members_user_name on public.household_members (user_id, lower(name));

alter table public.household_members enable row level security;

-- At most 12 family members per account (a sanity cap, not a plan limit).
create or replace function public.household_member_count(uid uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$ select count(*)::int from public.household_members where user_id = uid; $$;
revoke execute on function public.household_member_count(uuid) from public, anon;
grant execute on function public.household_member_count(uuid) to authenticated;

create policy "Users read their family members" on public.household_members
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add family members (up to 12)" on public.household_members
  for insert to authenticated with check (
    (select auth.uid()) = user_id and public.household_member_count((select auth.uid())) < 12
  );
create policy "Users edit their family members" on public.household_members
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users remove their family members" on public.household_members
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.household_members from anon, authenticated;
grant select, delete on public.household_members to authenticated;
grant insert (name, diets, allergies, custom_allergies, disliked_ingredients, included, allergy_data_consent_at) on public.household_members to authenticated;
grant update (name, diets, allergies, custom_allergies, disliked_ingredients, included, allergy_data_consent_at) on public.household_members to authenticated;
