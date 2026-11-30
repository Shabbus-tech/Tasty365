-- Contact form messages. Anyone (signed in or not) may send one; nobody can read them
-- through the API — the team reads them in the Supabase dashboard (Table editor).

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Set automatically when a signed-in user writes; null for visitors.
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 254 and email like '%_@_%'),
  topic text not null check (topic in ('general', 'feedback', 'recipe_idea', 'problem', 'privacy', 'partnership')),
  message text not null check (char_length(message) between 10 and 2000),
  handled boolean not null default false
);
comment on table public.contact_messages is 'Contact form. Insert-only for clients; read in the dashboard.';

alter table public.contact_messages enable row level security;
create policy "Anyone can send a contact message" on public.contact_messages
  for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, topic, message) on public.contact_messages to anon, authenticated;
