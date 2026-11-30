-- Cuisines a user would rather skip in their picks (a preference, never a filter).
-- Backward compatible: new optional column, empty for existing users.
alter table public.profiles
  add column avoid_cuisines text[] not null default '{}' constraint profiles_avoid_cuisines_check
    check (avoid_cuisines <@ array['andhra', 'telangana', 'tamil', 'kerala', 'karnataka', 'north_indian', 'bengali', 'maharashtrian', 'gujarati', 'punjabi', 'goan', 'kashmiri', 'assamese', 'odia', 'italian', 'mediterranean', 'middle_eastern', 'mexican', 'asian', 'chinese', 'japanese', 'thai', 'korean', 'american', 'continental', 'french', 'greek', 'indian_fusion', 'other']);
grant update (avoid_cuisines) on public.profiles to authenticated;
