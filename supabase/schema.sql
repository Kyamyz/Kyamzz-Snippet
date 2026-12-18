-- Kyamzz Snippet database schema
-- Run this in Supabase SQL Editor. Keep RLS enabled.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (username is null or username ~ '^[a-zA-Z0-9_]{3,24}$'),
  constraint bio_length check (char_length(bio) <= 160)
);

create table if not exists public.snippets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text not null default '',
  language text not null,
  category text not null default 'Other',
  code text not null,
  visibility text not null default 'public' check (visibility in ('public','private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint snippet_title_length check (char_length(title) between 1 and 100),
  constraint snippet_description_length check (char_length(description) <= 500),
  constraint snippet_language_length check (char_length(language) between 1 and 40),
  constraint snippet_code_length check (octet_length(code) <= 100000)
);

create index if not exists snippets_public_created_idx on public.snippets (created_at desc) where visibility = 'public';
create index if not exists snippets_user_created_idx on public.snippets (user_id, created_at desc);
create index if not exists snippets_language_idx on public.snippets (language);
create index if not exists snippets_slug_idx on public.snippets (slug);

alter table public.profiles enable row level security;
alter table public.snippets enable row level security;

drop policy if exists "Profiles are public to read" on public.profiles;
create policy "Profiles are public to read" on public.profiles for select using (true);
drop policy if exists "Users can create own profile" on public.profiles;
create policy "Users can create own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Public snippets or own snippets are readable" on public.snippets;
create policy "Public snippets or own snippets are readable" on public.snippets for select using (visibility = 'public' or auth.uid() = user_id);
drop policy if exists "Authenticated users can create own snippets" on public.snippets;
create policy "Authenticated users can create own snippets" on public.snippets for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Owners can update own snippets" on public.snippets;
create policy "Owners can update own snippets" on public.snippets for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Owners can delete own snippets" on public.snippets;
create policy "Owners can delete own snippets" on public.snippets for delete to authenticated using (auth.uid() = user_id);

-- Create a profile automatically for every newly registered GitHub user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen_username text;
begin
  chosen_username := coalesce(
    nullif(new.raw_user_meta_data ->> 'user_name', ''),
    nullif(new.raw_user_meta_data ->> 'preferred_username', ''),
    'dev_' || left(replace(new.id::text, '-', ''), 10)
  );

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    left(regexp_replace(chosen_username, '[^a-zA-Z0-9_]', '', 'g'), 24),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', chosen_username),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- The GitHub provider must be the only enabled provider in Supabase Auth dashboard.
