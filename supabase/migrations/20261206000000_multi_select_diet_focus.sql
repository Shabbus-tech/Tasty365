-- Tasty365: several diets (e.g. non-vegetarian + vegetarian) and several food focuses at sign-up.
-- Backward compatible: new array columns; `diet` and `food_focus` stay and hold the widest diet /
-- first focus for older clients. Existing answers are copied across.
-- Must match USER_DIETS and FOOD_FOCUSES in packages/core/src/vocabulary.ts (sync-tested).
-- Profiles already have RLS (owner-only select/update); this only adds columns.

alter table public.profiles
  add column diets text[] not null default '{}'
    constraint profiles_diets_check
    check (diets <@ array['vegan', 'jain', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference']),
  add column food_focuses text[] not null default '{}'
    constraint profiles_food_focuses_check
    check (food_focuses <@ array['lose_weight', 'gain_weight', 'healthy', 'tasty']
      and not (food_focuses @> array['lose_weight', 'gain_weight']));

update public.profiles set diets = array[diet] where diet is not null;
update public.profiles set food_focuses = array[food_focus] where food_focus is not null;

grant update (diets, food_focuses) on public.profiles to authenticated;
