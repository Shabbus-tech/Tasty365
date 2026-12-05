-- Tasty365: several diets (e.g. non-vegetarian + vegetarian) and several food focuses at sign-up.
-- Backward compatible: new array columns; `diet` and `food_focus` stay and hold the widest diet /
-- first focus for older clients. Existing answers are copied across.
-- Must match USER_DIETS and FOOD_FOCUSES in packages/core/src/vocabulary.ts (sync-tested).
-- Profiles already have RLS (owner-only select/update); this only adds columns.

-- Self-contained: also adds food_focus (from 20261205000000) when that migration wasn't applied,
-- so this file alone brings a database up to date.
alter table public.profiles
  add column if not exists food_focus text constraint profiles_food_focus_check
    check (food_focus in ('lose_weight', 'gain_weight', 'healthy', 'tasty'));
grant update (food_focus) on public.profiles to authenticated;

alter table public.profiles
  add column if not exists diets text[] not null default '{}'
    constraint profiles_diets_check
    check (diets <@ array['vegan', 'jain', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference']),
  add column if not exists food_focuses text[] not null default '{}'
    constraint profiles_food_focuses_check
    check (food_focuses <@ array['lose_weight', 'gain_weight', 'healthy', 'tasty']
      and not (food_focuses @> array['lose_weight', 'gain_weight']));

update public.profiles set diets = array[diet] where diet is not null;
update public.profiles set food_focuses = array[food_focus] where food_focus is not null;

grant update (diets, food_focuses) on public.profiles to authenticated;
