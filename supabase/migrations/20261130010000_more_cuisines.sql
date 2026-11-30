-- Tasty365: international cuisines in onboarding preferences.
-- Must match CUISINES in packages/core/src/vocabulary.ts (sync-tested).
alter table public.profiles drop constraint profiles_cuisines_check;
alter table public.profiles add constraint profiles_cuisines_check
  check (cuisines <@ array['andhra', 'telangana', 'tamil', 'kerala', 'karnataka', 'north_indian', 'bengali', 'maharashtrian', 'gujarati', 'punjabi', 'indian_fusion', 'italian', 'mediterranean', 'middle_eastern', 'mexican', 'asian', 'american', 'continental', 'other']);
