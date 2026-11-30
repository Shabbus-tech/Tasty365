\set ON_ERROR_STOP on
\set QUIET on
-- Contact messages: anyone can send, nobody can read or change them via the API.

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000c0c1', 'writer@example.com');

begin;
set local role anon;
insert into public.contact_messages (name, email, topic, message) values ('Visitor', 'v@example.com', 'feedback', 'Lovely recipes, thank you!');
do $$ begin
  perform * from public.contact_messages;
  raise exception 'FAIL: visitors must not read contact messages';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.contact_messages (name, email, topic, message) values ('X', 'x@example.com', 'spam', 'This is not a real topic.');
  raise exception 'FAIL: unknown topic must be rejected';
exception when check_violation then null; end $$;
do $$ begin
  insert into public.contact_messages (name, email, topic, message) values ('X', 'x@example.com', 'general', 'short');
  raise exception 'FAIL: too-short message must be rejected';
exception when check_violation then null; end $$;
do $$ begin
  insert into public.contact_messages (name, email, topic, message, handled) values ('X', 'x@example.com', 'general', 'Trying to set handled.', true);
  raise exception 'FAIL: clients must not set handled';
exception when insufficient_privilege then null; end $$;
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000c0c1"}', true) \g /dev/null
insert into public.contact_messages (name, email, topic, message) values ('Member', 'writer@example.com', 'problem', 'The planner did not load for me.');
do $$ begin
  update public.contact_messages set handled = true;
  raise exception 'FAIL: users must not update messages';
exception when insufficient_privilege then null; end $$;
do $$ begin
  delete from public.contact_messages;
  raise exception 'FAIL: users must not delete messages';
exception when insufficient_privilege then null; end $$;
commit;

do $$ begin
  assert (select count(*) from public.contact_messages) = 2, 'both messages stored';
  assert (select user_id from public.contact_messages where name = 'Member') = '00000000-0000-0000-0000-00000000c0c1', 'signed-in sender recorded';
  assert (select user_id from public.contact_messages where name = 'Visitor') is null, 'visitor has no user id';
end $$;
\echo contact.test.sql: all assertions passed
