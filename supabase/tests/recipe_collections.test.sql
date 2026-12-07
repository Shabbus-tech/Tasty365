\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'f1@example.com'),
  ('00000000-0000-0000-0000-0000000000f2', 'f2@example.com');

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f1"}', true) \g /dev/null

insert into public.saved_recipes (user_id, recipe_slug) values
  ('00000000-0000-0000-0000-0000000000f1', 'rajma'),
  ('00000000-0000-0000-0000-0000000000f1', 'poha');
insert into public.recipe_collections (name) values ('Weeknight dinners');
insert into public.recipe_collection_items (collection_id, recipe_slug)
  select id, 'rajma' from public.recipe_collections where name = 'Weeknight dinners';

do $$ begin
  insert into public.recipe_collections (name) values ('weeknight DINNERS');
  raise exception 'FAIL: duplicate name (any case) must be rejected';
exception when unique_violation then null; end $$;

do $$ begin
  insert into public.recipe_collections (name) values ('  padded ');
  raise exception 'FAIL: untrimmed name must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.recipe_collections (name) values (repeat('x', 41));
  raise exception 'FAIL: 41-character name must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  insert into public.recipe_collections (user_id, name) values ('00000000-0000-0000-0000-0000000000f2', 'Not mine');
  raise exception 'FAIL: setting user_id must be denied';
exception when insufficient_privilege then null; end $$;

do $$ begin
  insert into public.recipe_collection_items (collection_id, recipe_slug)
    select id, 'jeera-rice' from public.recipe_collections where name = 'Weeknight dinners';
  raise exception 'FAIL: only saved recipes can go in a collection';
exception when foreign_key_violation then null; end $$;

update public.recipe_collections set name = 'Quick dinners' where name = 'Weeknight dinners';

do $$ begin
  update public.recipe_collections set created_at = now() - interval '1 day';
  raise exception 'FAIL: only the name can be changed';
exception when insufficient_privilege then null; end $$;
commit;

-- f2 cannot see, rename, delete or add to f1's collections
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f2"}', true) \g /dev/null
insert into public.saved_recipes (user_id, recipe_slug) values ('00000000-0000-0000-0000-0000000000f2', 'rajma');
do $$ declare n int; begin
  assert (select count(*) from public.recipe_collections) = 0, 'f2 must not see f1 collections';
  assert (select count(*) from public.recipe_collection_items) = 0, 'f2 must not see f1 items';
  update public.recipe_collections set name = 'Hacked';
  get diagnostics n = row_count;
  assert n = 0, 'f2 must not rename f1 collections';
  delete from public.recipe_collections;
  get diagnostics n = row_count;
  assert n = 0, 'f2 must not delete f1 collections';
end $$;
do $$ begin
  insert into public.recipe_collection_items (collection_id, recipe_slug)
    values ((select max(id) from public.recipe_collections), 'rajma');
  raise exception 'FAIL: adding to another user''s collection must be denied';
exception when insufficient_privilege then null; end $$;
-- The same name is fine for a different person.
insert into public.recipe_collections (name) values ('Quick dinners');
commit;

-- Unsaving removes the recipe from collections; deleting a collection removes its items.
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f1"}', true) \g /dev/null
do $$ begin
  assert (select name from public.recipe_collections) = 'Quick dinners', 'rename kept';
  assert (select count(*) from public.recipe_collection_items) = 1, 'one item';
end $$;
delete from public.saved_recipes where recipe_slug = 'rajma';
do $$ begin
  assert (select count(*) from public.recipe_collection_items) = 0, 'unsaving removes it from collections';
end $$;
insert into public.recipe_collection_items (collection_id, recipe_slug) select id, 'poha' from public.recipe_collections;
delete from public.recipe_collections;
do $$ begin
  assert (select count(*) from public.recipe_collection_items) = 0, 'deleting a collection removes its items';
end $$;
commit;

-- The 50-collection cap (f1 is premium-free; the cap applies to everyone).
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f1"}', true) \g /dev/null
insert into public.recipe_collections (name) select 'C' || g from generate_series(1, 50) g;
do $$ begin
  insert into public.recipe_collections (name) values ('One too many');
  raise exception 'FAIL: the 51st collection must be refused';
exception when insufficient_privilege then null; end $$;
commit;

delete from auth.users where id in ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000f2');
\echo 'recipe_collections.test.sql: all assertions passed'
