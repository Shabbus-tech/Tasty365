\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'd1@example.com'),
  ('00000000-0000-0000-0000-0000000000d2', 'd2@example.com');

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d1"}', true) \g /dev/null

insert into public.food_diary_entries (entry_date, meal_type, recipe_slug, servings) values (current_date, 'lunch', 'rajma', 1.5);
insert into public.food_diary_entries (entry_date, meal_type, custom_label) values (current_date, 'snack', '2 rotis from the canteen');

do $$ begin
  insert into public.food_diary_entries (entry_date, meal_type) values (current_date, 'lunch');
  raise exception 'FAIL: an entry needs a recipe or a note';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.food_diary_entries (entry_date, meal_type, recipe_slug, custom_label) values (current_date, 'lunch', 'rajma', 'and rice');
  raise exception 'FAIL: an entry is a recipe or a note, not both';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.food_diary_entries (entry_date, meal_type, recipe_slug) values (current_date, 'brunch', 'rajma');
  raise exception 'FAIL: unknown meal type must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.food_diary_entries (entry_date, meal_type, recipe_slug, servings) values (current_date, 'lunch', 'rajma', 11);
  raise exception 'FAIL: servings above 10 must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.food_diary_entries (entry_date, meal_type, recipe_slug) values (current_date + 5, 'lunch', 'rajma');
  raise exception 'FAIL: dates far in the future must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.food_diary_entries (entry_date, meal_type, custom_label) values (current_date, 'lunch', repeat('x', 81));
  raise exception 'FAIL: notes over 80 characters must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.food_diary_entries (user_id, entry_date, meal_type, recipe_slug) values ('00000000-0000-0000-0000-0000000000d2', current_date, 'lunch', 'rajma');
  raise exception 'FAIL: setting user_id must be denied';
exception when insufficient_privilege then null; end $$;

update public.food_diary_entries set servings = 2 where recipe_slug = 'rajma';

do $$ begin
  update public.food_diary_entries set recipe_slug = 'poha';
  raise exception 'FAIL: only servings can be changed';
exception when insufficient_privilege then null; end $$;
commit;

-- d2 cannot see or touch d1's diary
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d2"}', true) \g /dev/null
do $$ declare n int; begin
  assert (select count(*) from public.food_diary_entries) = 0, 'd2 must not see d1 diary';
  update public.food_diary_entries set servings = 3;
  get diagnostics n = row_count;
  assert n = 0, 'd2 must not edit d1 diary';
  delete from public.food_diary_entries;
  get diagnostics n = row_count;
  assert n = 0, 'd2 must not delete d1 diary';
end $$;
commit;

-- The 40-a-day cap.
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d1"}', true) \g /dev/null
do $$ begin
  assert (select servings from public.food_diary_entries where recipe_slug = 'rajma') = 2, 'servings updated';
end $$;
insert into public.food_diary_entries (entry_date, meal_type, custom_label) select current_date - 1, 'snack', 'item ' || g from generate_series(1, 40) g;
do $$ begin
  insert into public.food_diary_entries (entry_date, meal_type, custom_label) values (current_date - 1, 'snack', 'one too many');
  raise exception 'FAIL: the 41st entry in a day must be refused';
exception when insufficient_privilege then null; end $$;
commit;

delete from auth.users where id in ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000d2');
do $$ begin
  assert (select count(*) from public.food_diary_entries) = 0, 'diary removed with the account';
end $$;
\echo 'food_diary.test.sql: all assertions passed'
