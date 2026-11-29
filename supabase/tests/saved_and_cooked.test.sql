\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'c1@example.com'),
  ('00000000-0000-0000-0000-0000000000c2', 'c2@example.com');

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c1"}', true) \g /dev/null

insert into public.saved_recipes (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000c1', 'rajma');
insert into public.cooked_log (recipe_slug, rating) values ('rajma', 5);

do $$ begin
  insert into public.saved_recipes (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000c2', 'rajma');
  raise exception 'FAIL: saving for another user must be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  insert into public.cooked_log (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000c2', 'rajma');
  raise exception 'FAIL: setting user_id on cooked_log must be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  insert into public.saved_recipes (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000c1', 'Bad Slug;drop');
  raise exception 'FAIL: invalid slug must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  update public.cooked_log set rating = 6;
  raise exception 'FAIL: rating above 5 must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  update public.cooked_log set recipe_slug = 'jeera-rice';
  raise exception 'FAIL: changing the logged recipe must be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  insert into public.cooked_log (recipe_slug) values ('rajma');
  raise exception 'FAIL: logging the same recipe twice on one day must be rejected';
exception when unique_violation then null; end $$;

update public.cooked_log set rating = 4;
commit;

-- user 2 cannot see or touch user 1's rows
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c2"}', true) \g /dev/null
do $$ declare n int; begin
  assert (select count(*) from public.saved_recipes) = 0, 'c2 must not see c1 saved recipes';
  assert (select count(*) from public.cooked_log) = 0, 'c2 must not see c1 cooking log';
  delete from public.saved_recipes;
  get diagnostics n = row_count;
  assert n = 0, 'c2 must not delete c1 saved recipes';
end $$;
commit;

begin;
set local role anon;
do $$ begin
  perform * from public.saved_recipes;
  raise exception 'FAIL: anon must not read saved recipes';
exception when insufficient_privilege then null; end $$;
commit;

do $$ begin
  assert (select rating from public.cooked_log where user_id = '00000000-0000-0000-0000-0000000000c1') = 4, 'rating updated';
end $$;

-- account deletion cascades
delete from auth.users where id = '00000000-0000-0000-0000-0000000000c1';
do $$ begin
  assert not exists (select 1 from public.saved_recipes where user_id = '00000000-0000-0000-0000-0000000000c1'), 'saved cascade';
  assert not exists (select 1 from public.cooked_log where user_id = '00000000-0000-0000-0000-0000000000c1'), 'cooked cascade';
end $$;

\echo 'saved_and_cooked.test.sql: all assertions passed'
