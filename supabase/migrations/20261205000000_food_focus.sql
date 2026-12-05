-- Tasty365: main food focus, asked first at sign-up (lose weight, gain weight, eat healthy, tasty food).
-- Backward compatible: a nullable column; existing rows start as "not answered".
-- Must match FOOD_FOCUSES in packages/core/src/vocabulary.ts (sync-tested).
-- Profiles already have RLS (owner-only select/update); this only adds a column.

alter table public.profiles
  add column food_focus text constraint profiles_food_focus_check
    check (food_focus in ('lose_weight', 'gain_weight', 'healthy', 'tasty'));

grant update (food_focus) on public.profiles to authenticated;
