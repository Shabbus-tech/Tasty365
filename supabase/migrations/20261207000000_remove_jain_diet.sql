-- Tasty365: the Jain diet option is removed (decision D34). Jain users become Vegetarian, so they
-- keep seeing vegetarian recipes; they can change this in their profile.
-- Must match USER_DIETS in packages/core/src/vocabulary.ts (sync-tested).
-- Profiles already have RLS (owner-only select/update); this only changes data and CHECK lists.

update public.profiles set diet = 'vegetarian' where diet = 'jain';

-- Swap 'jain' for 'vegetarian' in the multi-select list, keeping each value once.
update public.profiles
set diets = array(
  select distinct case when d = 'jain' then 'vegetarian' else d end
  from unnest(diets) as d
)
where 'jain' = any (diets);

alter table public.profiles drop constraint if exists profiles_diet_check;
alter table public.profiles add constraint profiles_diet_check
  check (diet in ('vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference'));

alter table public.profiles drop constraint if exists profiles_diets_check;
alter table public.profiles add constraint profiles_diets_check
  check (diets <@ array['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference']);
