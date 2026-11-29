-- Tasty365 — Phase 2: user profiles, roles, account deletion.
-- Vocabularies mirror packages/core/src/vocabulary.ts (kept in sync by supabase/tests).
-- Text + CHECK constraints are used instead of Postgres enums so values can be added
-- with a simple migration.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles: one row per auth user, created automatically on sign-up.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  diet text check (diet in ('vegan', 'jain', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference')),
  cuisines text[] not null default '{}'
    check (cuisines <@ array['andhra', 'telangana', 'tamil', 'kerala', 'karnataka', 'north_indian', 'bengali', 'maharashtrian', 'gujarati', 'punjabi', 'indian_fusion', 'other']),
  goals text[] not null default '{}'
    check (goals <@ array['balanced_eating', 'higher_protein', 'meal_planning', 'portion_awareness', 'more_vegetables', 'general_wellness']),
  allergies text[] not null default '{}'
    check (allergies <@ array['dairy', 'peanuts', 'tree_nuts', 'eggs', 'fish', 'shellfish', 'soy', 'gluten', 'sesame']),
  custom_allergies text[] not null default '{}'
    check (cardinality(custom_allergies) <= 20),
  disliked_ingredients text[] not null default '{}'
    check (cardinality(disliked_ingredients) <= 50),
  cooking_time text check (cooking_time in ('under_15', 'under_30', 'under_60', 'any')),
  budget text check (budget in ('low', 'medium', 'high')),
  household_size smallint check (household_size between 1 and 20),
  -- DPDP Act 2023: explicit consent before storing allergy (health-related) data.
  allergy_data_consent_at timestamptz,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint allergy_data_requires_consent check (
    (cardinality(allergies) = 0 and cardinality(custom_allergies) = 0)
    or allergy_data_consent_at is not null
  )
);

comment on table public.profiles is 'User preferences from onboarding. Owner-only access via RLS.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create an empty profile whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- No insert policy (rows come from the sign-up trigger) and no delete policy
-- (rows are removed by delete_my_account via the auth.users cascade).
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
-- Column-level grant: users may not rewrite id or timestamps.
grant update (
  display_name, diet, cuisines, goals, allergies, custom_allergies, disliked_ingredients,
  cooking_time, budget, household_size, allergy_data_consent_at, onboarding_completed_at
) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Roles: admin/editor access for the recipe dashboard (Phase 3).
-- Written only with the service role or SQL editor, never from clients.
-- ---------------------------------------------------------------------------
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

alter table public.user_roles enable row level security;

create policy "Users can see their own roles"
  on public.user_roles for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = required_role
  );
$$;

revoke execute on function public.has_role(text) from public, anon;
grant execute on function public.has_role(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Account deletion (App Store requirement; DPDP right to erasure).
-- Deletes the caller's auth user; profiles and roles cascade.
-- ---------------------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
