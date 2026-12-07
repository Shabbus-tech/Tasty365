-- RLS and constraint tests for 20261129000000_profiles.sql. Any failure aborts (ON_ERROR_STOP).
\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');

do $$ begin
  assert (select count(*) from public.profiles where id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b')) = 2,
    'sign-up trigger should create a profile per user';
end $$;

-- ---------- as user A ----------
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true) \g /dev/null

do $$ begin
  assert (select count(*) from public.profiles) = 1, 'user A must see only their own profile';
  assert (select id from public.profiles) = '00000000-0000-0000-0000-00000000000a', 'visible row must be A';
end $$;

update public.profiles set diet = 'eggetarian', cuisines = array['gujarati'], household_size = 4,
  onboarding_completed_at = now();
do $$ begin
  assert (select diet from public.profiles) = 'eggetarian', 'A can update own profile';
end $$;

-- The Jain option was removed (D34): it can no longer be saved.
do $$ begin
  begin
    update public.profiles set diet = 'jain';
    raise exception 'jain diet must be rejected';
  exception when check_violation then null;
  end;
  begin
    update public.profiles set diets = array['jain'];
    raise exception 'jain in diets must be rejected';
  exception when check_violation then null;
  end;
end $$;

do $$ declare n int; begin
  update public.profiles set diet = 'vegan' where id = '00000000-0000-0000-0000-00000000000b';
  get diagnostics n = row_count;
  assert n = 0, 'A must not be able to update B';
end $$;

do $$ begin
  insert into public.profiles (id) values (gen_random_uuid());
  raise exception 'FAIL: insert into profiles should be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  delete from public.profiles;
  raise exception 'FAIL: delete from profiles should be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  delete from public.user_roles;
  raise exception 'FAIL: delete from user_roles should be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  update public.profiles set created_at = now();
  raise exception 'FAIL: updating created_at should be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  update public.profiles set diet = 'carnivore';
  raise exception 'FAIL: invalid diet should be rejected';
exception when check_violation then null; end $$;

do $$ begin
  update public.profiles set cuisines = array['klingon'];
  raise exception 'FAIL: invalid cuisine should be rejected';
exception when check_violation then null; end $$;

do $$ begin
  update public.profiles set allergies = array['peanuts'];
  raise exception 'FAIL: allergies without consent should be rejected';
exception when check_violation then null; end $$;

do $$ begin
  update public.profiles set custom_allergies = array['mustard'];
  raise exception 'FAIL: custom allergies without consent should be rejected';
exception when check_violation then null; end $$;

update public.profiles set allergies = array['peanuts'], allergy_data_consent_at = now();

-- Onboarding preferences (migration 20261202000000): new values and optional columns.
update public.profiles set allergies = array['mustard', 'peanuts'], cuisines = array['goan', 'thai', 'odia'],
  goals = array['more_fibre', 'less_added_sugar', 'weight_management'],
  cooking_skill = 'beginner', kitchen_equipment = array['pressure_cooker', 'air_fryer'], spice_level = 'mild';
do $$ begin
  assert (select cooking_skill from public.profiles) = 'beginner', 'cooking skill saved';
  assert (select kitchen_equipment from public.profiles) = array['pressure_cooker', 'air_fryer'], 'equipment saved';
end $$;
update public.profiles set cooking_skill = null, spice_level = null, kitchen_equipment = '{}';
-- Main food focus (migration 20261205000000).
update public.profiles set food_focus = 'lose_weight';
do $$ begin
  assert (select food_focus from public.profiles) = 'lose_weight', 'food focus saved';
end $$;
do $$ begin
  update public.profiles set food_focus = 'starve';
  raise exception 'FAIL: unknown food focus should be rejected';
exception when check_violation then null; end $$;
update public.profiles set food_focus = null;
-- Several diets and focuses (migration 20261206000000).
update public.profiles set diets = array['vegetarian', 'non_vegetarian'], food_focuses = array['healthy', 'tasty'];
do $$ begin
  assert (select diets from public.profiles) = array['vegetarian', 'non_vegetarian'], 'diets saved';
  assert (select food_focuses from public.profiles) = array['healthy', 'tasty'], 'focuses saved';
end $$;
do $$ begin
  update public.profiles set diets = array['vegetarian', 'carnivore'];
  raise exception 'FAIL: unknown diet in diets should be rejected';
exception when check_violation then null; end $$;
do $$ begin
  update public.profiles set food_focuses = array['lose_weight', 'gain_weight'];
  raise exception 'FAIL: lose and gain weight together should be rejected';
exception when check_violation then null; end $$;
update public.profiles set diets = '{}', food_focuses = '{}';
update public.profiles set avoid_cuisines = array['mexican', 'korean'];
do $$ begin
  assert (select avoid_cuisines from public.profiles) = array['mexican', 'korean'], 'cuisines to avoid saved';
end $$;
do $$ begin
  update public.profiles set avoid_cuisines = array['martian'];
  raise exception 'FAIL: unknown cuisine to avoid should be rejected';
exception when check_violation then null; end $$;
do $$ begin
  update public.profiles set kitchen_equipment = array['teleporter'];
  raise exception 'FAIL: unknown equipment should be rejected';
exception when check_violation then null; end $$;
do $$ begin
  update public.profiles set spice_level = 'nuclear';
  raise exception 'FAIL: unknown spice level should be rejected';
exception when check_violation then null; end $$;
do $$ begin
  update public.profiles set cooking_skill = 'wizard';
  raise exception 'FAIL: unknown cooking skill should be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000a', 'admin');
  raise exception 'FAIL: users must not grant themselves roles';
exception when insufficient_privilege then null; end $$;

do $$ begin
  assert not public.has_role('admin'), 'A is not an admin';
end $$;
commit;

-- ---------- anonymous ----------
begin;
set local role anon;
do $$ begin
  perform * from public.profiles;
  raise exception 'FAIL: anon must not read profiles';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.delete_my_account();
  raise exception 'FAIL: anon must not call delete_my_account';
exception when insufficient_privilege then null; end $$;
commit;

-- ---------- roles granted by an operator ----------
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000b', 'admin');
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', true) \g /dev/null
do $$ begin
  assert public.has_role('admin'), 'B should be admin';
  assert (select count(*) from public.user_roles) = 1, 'B sees only own roles';
end $$;
commit;

-- ---------- account deletion ----------
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true) \g /dev/null
select public.delete_my_account() \g /dev/null
commit;

do $$ begin
  assert not exists (select 1 from auth.users where id = '00000000-0000-0000-0000-00000000000a'), 'A auth user deleted';
  assert not exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000a'), 'A profile cascaded';
  assert exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000b'), 'B untouched';
  assert exists (select 1 from public.user_roles where user_id = '00000000-0000-0000-0000-00000000000b'), 'B roles untouched';
end $$;

begin;
set local role authenticated;
select set_config('request.jwt.claims', '', true) \g /dev/null
do $$ begin
  perform public.delete_my_account();
  raise exception 'FAIL: delete_my_account without a user should fail';
exception when insufficient_privilege then null; end $$;
commit;

\echo 'profiles.test.sql: all assertions passed'
