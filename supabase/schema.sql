-- Viscan YouthMappers website: database setup for Supabase
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

-- 1. Officer profiles and roles ---------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text check (role in ('super', 'website', 'content')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

drop policy if exists "profiles: read own or admins read all" on public.profiles;
create policy "profiles: read own or admins read all" on public.profiles
  for select using (id = auth.uid() or public.my_role() in ('super', 'website'));

drop policy if exists "profiles: super admin assigns roles" on public.profiles;
create policy "profiles: super admin assigns roles" on public.profiles
  for update using (public.my_role() = 'super') with check (public.my_role() = 'super');

-- New sign-ups get a profile with no role (no dashboard access until a Super Administrator assigns one).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Website content (one JSON document per item) ----------------------------
create table if not exists public.docs (
  path text primary key,
  collection text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint docs_path_ok check (path ~ '^[a-z]+/[A-Za-z0-9_.:@+~-]{1,200}$'),
  constraint docs_size_ok check (pg_column_size(data) < 200000)
);
create index if not exists docs_collection_idx on public.docs (collection);
alter table public.docs enable row level security;

create or replace function public.can_write(col text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when col in ('projects', 'events', 'news') then public.my_role() in ('super', 'website', 'content')
    when col in ('people', 'awards', 'terms', 'site', 'applications', 'messages') then public.my_role() in ('super', 'website')
    else false end
$$;

drop policy if exists "docs: public reads published content" on public.docs;
create policy "docs: public reads published content" on public.docs
  for select using (
    collection in ('projects', 'events', 'news', 'people', 'awards', 'terms', 'site')
    or (collection in ('applications', 'messages') and public.my_role() in ('super', 'website'))
  );

drop policy if exists "docs: officers write by role" on public.docs;
create policy "docs: officers write by role" on public.docs
  for insert with check (public.can_write(collection));
drop policy if exists "docs: officers update by role" on public.docs;
create policy "docs: officers update by role" on public.docs
  for update using (public.can_write(collection)) with check (public.can_write(collection));
drop policy if exists "docs: officers delete by role" on public.docs;
create policy "docs: officers delete by role" on public.docs
  for delete using (public.can_write(collection));

-- Anyone (no login needed) can submit a membership application or a contact message,
-- but cannot read, change or delete them.
drop policy if exists "docs: public submits applications and messages" on public.docs;
create policy "docs: public submits applications and messages" on public.docs
  for insert to anon, authenticated with check (
    collection in ('applications', 'messages')
    and pg_column_size(data) < 20000
  );

-- 3. Photo storage -----------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media: public read" on storage.objects;
create policy "media: public read" on storage.objects
  for select using (bucket_id = 'media');
drop policy if exists "media: officers upload" on storage.objects;
create policy "media: officers upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.my_role() in ('super', 'website', 'content'));
drop policy if exists "media: officers delete" on storage.objects;
create policy "media: officers delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.my_role() in ('super', 'website', 'content'));

-- 4. API permissions (row-level security above still decides which rows) ----
grant usage on schema public to anon, authenticated;
grant select, insert on public.docs to anon;
grant select, insert, update, delete on public.docs to authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.my_role() to anon, authenticated;
grant execute on function public.can_write(text) to anon, authenticated;

-- 5. Make yourself Super Administrator ---------------------------------------
-- After you create your account on the website (Officer sign-in → Create account),
-- run this line with your own email address:
--   update public.profiles set role = 'super' where email = 'you@example.com';
