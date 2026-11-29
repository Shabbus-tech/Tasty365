\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'd1@example.com'),
  ('00000000-0000-0000-0000-0000000000d2', 'd2@example.com');

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d1"}', true) \g /dev/null

insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings) values ('2026-12-01', 'lunch', 'rajma', 4);
insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings) values ('2026-12-01', 'lunch', 'jeera-rice', 4);
update public.meal_plan_entries set servings = 6 where recipe_slug = 'rajma';

do $$ begin
  insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings) values ('2026-12-01', 'brunch', 'rajma', 2);
  raise exception 'FAIL: unknown meal type must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings) values ('2026-12-01', 'dinner', 'rajma', 0);
  raise exception 'FAIL: zero servings must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.meal_plan_entries (plan_date, meal_type, recipe_slug, servings) values ('2026-12-01', 'lunch', 'rajma', 2);
  raise exception 'FAIL: same recipe twice in one slot must be rejected';
exception when unique_violation then null; end $$;

do $$ begin
  insert into public.meal_plan_entries (user_id, plan_date, meal_type, recipe_slug, servings) values ('00000000-0000-0000-0000-0000000000d2', '2026-12-01', 'lunch', 'rajma', 2);
  raise exception 'FAIL: adding to another user''s plan must be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  update public.meal_plan_entries set recipe_slug = 'chicken-curry';
  raise exception 'FAIL: changing the recipe of an entry must be denied (delete and re-add instead)';
exception when insufficient_privilege then null; end $$;

insert into public.grocery_items (week_start, item_key, checked) values ('2026-11-30', 'onion', true);
insert into public.grocery_items (week_start, item_key, custom_label) values ('2026-11-30', 'custom-abc123', 'Bread');
update public.grocery_items set checked = true where item_key = 'custom-abc123';

do $$ begin
  insert into public.grocery_items (week_start, item_key) values ('2026-12-01', 'tomato');
  raise exception 'FAIL: week_start must be a Monday';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.grocery_items (week_start, item_key) values ('2026-11-30', 'custom-xyz');
  raise exception 'FAIL: custom items need a label';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.grocery_items (week_start, item_key, custom_label) values ('2026-11-30', 'tomato', 'Tomatoes');
  raise exception 'FAIL: catalogue items must not carry a custom label';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.grocery_items (week_start, item_key) values ('2026-11-30', 'Robert''); drop table x;--');
  raise exception 'FAIL: malformed keys must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  update public.grocery_items set custom_label = 'Hacked';
  raise exception 'FAIL: only the checked flag may be updated';
exception when insufficient_privilege then null; end $$;
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d2"}', true) \g /dev/null
do $$ declare n int; begin
  assert (select count(*) from public.meal_plan_entries) = 0, 'd2 must not see d1 plan';
  assert (select count(*) from public.grocery_items) = 0, 'd2 must not see d1 grocery items';
  update public.meal_plan_entries set servings = 1;
  get diagnostics n = row_count;
  assert n = 0, 'd2 must not change d1 plan';
  delete from public.grocery_items;
  get diagnostics n = row_count;
  assert n = 0, 'd2 must not delete d1 grocery items';
end $$;
commit;

begin;
set local role anon;
do $$ begin
  perform * from public.meal_plan_entries;
  raise exception 'FAIL: anon must not read plans';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform * from public.grocery_items;
  raise exception 'FAIL: anon must not read grocery items';
exception when insufficient_privilege then null; end $$;
commit;

do $$ begin
  assert (select servings from public.meal_plan_entries where recipe_slug = 'rajma') = 6, 'servings updated';
  assert (select count(*) from public.grocery_items where checked) = 2, 'both items ticked';
end $$;

delete from auth.users where id = '00000000-0000-0000-0000-0000000000d1';
do $$ begin
  assert not exists (select 1 from public.meal_plan_entries), 'plan cascades on account deletion';
  assert not exists (select 1 from public.grocery_items), 'grocery items cascade on account deletion';
end $$;

\echo 'planner_and_grocery.test.sql: all assertions passed'
