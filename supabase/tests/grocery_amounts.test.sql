\set ON_ERROR_STOP on
\set QUIET on

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'e1@example.com'),
  ('00000000-0000-0000-0000-0000000000e2', 'e2@example.com');

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1"}', true) \g /dev/null

-- A planned ingredient with the user's own amount, and a typed item with an amount.
insert into public.grocery_items (week_start, item_key, amount) values ('2026-11-30', 'onion', '2 kg');
insert into public.grocery_items (week_start, item_key, custom_label, amount) values ('2026-11-30', 'custom-bread1', 'Bread', '1 loaf');
update public.grocery_items set amount = '3 kg' where item_key = 'onion';
update public.grocery_items set amount = null where item_key = 'custom-bread1';

do $$ begin
  update public.grocery_items set amount = repeat('x', 41) where item_key = 'onion';
  raise exception 'FAIL: amounts over 40 characters must be rejected';
exception when check_violation then null; end $$;

do $$ begin
  update public.grocery_items set amount = '   ' where item_key = 'onion';
  raise exception 'FAIL: blank amounts must be rejected (use null)';
exception when check_violation then null; end $$;

do $$ begin
  update public.grocery_items set custom_label = 'Cake' where item_key = 'custom-bread1';
  raise exception 'FAIL: item names stay read-only';
exception when insufficient_privilege then null; end $$;
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e2"}', true) \g /dev/null
do $$ declare n int; begin
  update public.grocery_items set amount = '0 g';
  get diagnostics n = row_count;
  assert n = 0, 'e2 must not change e1 amounts';
  assert (select count(*) from public.grocery_items) = 0, 'e2 must not see e1 items';
end $$;
commit;

do $$ begin
  assert (select amount from public.grocery_items where item_key = 'onion') = '3 kg', 'amount updated';
  assert (select amount from public.grocery_items where item_key = 'custom-bread1') is null, 'amount cleared';
end $$;

delete from auth.users where id in ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000e2');
\echo 'grocery_amounts.test.sql: all assertions passed'
