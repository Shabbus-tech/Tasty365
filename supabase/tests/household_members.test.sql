\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a1@example.com'),
  ('00000000-0000-0000-0000-0000000000a2', 'a2@example.com');

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1"}', true) \g /dev/null

insert into public.household_members (name, diets) values ('Dadi', array['vegetarian']);
insert into public.household_members (name, allergies, allergy_data_consent_at) values ('Aarav', array['peanuts'], now());

do $$ begin
  insert into public.household_members (name, allergies) values ('Meera', array['eggs']);
  raise exception 'FAIL: allergies without consent must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.household_members (name, custom_allergies) values ('Meera', array['coconut']);
  raise exception 'FAIL: custom allergies without consent must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.household_members (name, diets) values ('Meera', array['jain']);
  raise exception 'FAIL: unknown diet must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.household_members (name, allergies, allergy_data_consent_at) values ('Meera', array['chocolate'], now());
  raise exception 'FAIL: unknown allergen must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.household_members (name) values ('dadi');
  raise exception 'FAIL: duplicate name (any case) must be rejected';
exception when unique_violation then null; end $$;

do $$ begin
  insert into public.household_members (name) values (' Padded');
  raise exception 'FAIL: untrimmed name must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.household_members (user_id, name) values ('00000000-0000-0000-0000-0000000000a2', 'Not mine');
  raise exception 'FAIL: setting user_id must be denied';
exception when insufficient_privilege then null; end $$;

update public.household_members set included = false, disliked_ingredients = array['karela'] where name = 'Dadi';

do $$ begin
  update public.household_members set allergy_data_consent_at = null where name = 'Aarav';
  raise exception 'FAIL: withdrawing consent while allergies are stored must be rejected';
exception when check_violation then null; end $$;

-- Withdrawing consent together with the allergies is fine.
update public.household_members set allergies = '{}', allergy_data_consent_at = null where name = 'Aarav';

do $$ begin
  update public.household_members set created_at = now() - interval '1 day';
  raise exception 'FAIL: created_at is read-only';
exception when insufficient_privilege then null; end $$;
commit;

-- a2 cannot see or touch a1's family
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a2"}', true) \g /dev/null
do $$ declare n int; begin
  assert (select count(*) from public.household_members) = 0, 'a2 must not see a1 family';
  update public.household_members set name = 'Hacked';
  get diagnostics n = row_count;
  assert n = 0, 'a2 must not edit a1 family';
  delete from public.household_members;
  get diagnostics n = row_count;
  assert n = 0, 'a2 must not delete a1 family';
end $$;
insert into public.household_members (name) values ('Dadi'); -- same name, different account: fine
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1"}', true) \g /dev/null
do $$ begin
  assert (select included from public.household_members where name = 'Dadi') = false, 'included saved';
  assert (select disliked_ingredients from public.household_members where name = 'Dadi') = array['karela'], 'dislikes saved';
end $$;
-- The 12-member cap.
insert into public.household_members (name) select 'M' || g from generate_series(1, 10) g;
do $$ begin
  insert into public.household_members (name) values ('One too many');
  raise exception 'FAIL: the 13th member must be refused';
exception when insufficient_privilege then null; end $$;
commit;

-- Deleting the account removes the family.
delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1';
do $$ begin
  assert (select count(*) from public.household_members where user_id = '00000000-0000-0000-0000-0000000000a1') = 0, 'family removed with the account';
end $$;
delete from auth.users where id = '00000000-0000-0000-0000-0000000000a2';
\echo 'household_members.test.sql: all assertions passed'
