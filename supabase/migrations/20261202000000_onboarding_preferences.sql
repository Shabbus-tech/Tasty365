-- Tasty365: richer onboarding preferences.
-- Backward compatible: only adds values and nullable/defaulted columns; existing rows keep
-- their data (new columns start empty = "not answered").
-- Must match packages/core/src/vocabulary.ts (sync-tested).

-- More cuisines (Goan, Kashmiri, Assamese, Odisha, Chinese, Japanese, Thai, Korean, French, Greek).
alter table public.profiles drop constraint profiles_cuisines_check;
alter table public.profiles add constraint profiles_cuisines_check
  check (cuisines <@ array['andhra', 'telangana', 'tamil', 'kerala', 'karnataka', 'north_indian', 'bengali', 'maharashtrian', 'gujarati', 'punjabi', 'goan', 'kashmiri', 'assamese', 'odia', 'italian', 'mediterranean', 'middle_eastern', 'mexican', 'asian', 'chinese', 'japanese', 'thai', 'korean', 'american', 'continental', 'french', 'greek', 'indian_fusion', 'other']);

-- New goals (more fibre, less added sugar, weight management).
alter table public.profiles drop constraint profiles_goals_check;
alter table public.profiles add constraint profiles_goals_check
  check (goals <@ array['balanced_eating', 'higher_protein', 'more_vegetables', 'portion_awareness', 'more_fibre', 'less_added_sugar', 'weight_management', 'meal_planning', 'general_wellness']);

-- Mustard joins the allergen list.
alter table public.profiles drop constraint profiles_allergies_check;
alter table public.profiles add constraint profiles_allergies_check
  check (allergies <@ array['dairy', 'peanuts', 'tree_nuts', 'eggs', 'fish', 'shellfish', 'soy', 'gluten', 'sesame', 'mustard']);

-- Optional cooking-style preferences.
alter table public.profiles
  add column cooking_skill text constraint profiles_cooking_skill_check
    check (cooking_skill in ('beginner', 'intermediate', 'advanced')),
  add column kitchen_equipment text[] not null default '{}' constraint profiles_kitchen_equipment_check
    check (kitchen_equipment <@ array['gas_stove', 'induction', 'microwave', 'oven', 'air_fryer', 'pressure_cooker', 'mixer_grinder', 'rice_cooker']),
  add column spice_level text constraint profiles_spice_level_check
    check (spice_level in ('mild', 'medium', 'spicy', 'very_spicy'));

grant update (cooking_skill, kitchen_equipment, spice_level) on public.profiles to authenticated;
