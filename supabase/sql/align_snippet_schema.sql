-- Kyamzz Snippet: align Supabase schema with the current Next.js app.
-- Safe to run once in Supabase SQL Editor; statements are idempotent where practical.
-- Existing snippet rows and user data are preserved.

begin;

-- 1) Keep the existing boolean as the canonical storage field, while exposing
--    the text value expected by the app (public/private) as a generated column.
alter table public.snippets
  add column if not exists visibility text
  generated always as (
    case when is_public then 'public'::text else 'private'::text end
  ) stored;

-- 2) Profile page currently reads bio; keep it nullable for existing accounts.
alter table public.profiles
  add column if not exists bio text;

-- 3) Match the application's Zod limits (title 100, description 500).
alter table public.snippets
  drop constraint if exists snippets_title_check;
alter table public.snippets
  add constraint snippets_title_check
  check (char_length(title) between 1 and 100);

alter table public.snippets
  drop constraint if exists snippets_description_check;
alter table public.snippets
  add constraint snippets_description_check
  check (char_length(description) <= 500);

-- 4) Add an explicit relationship for PostgREST's profiles(username, avatar_url)
--    nested select used by the home feed. Existing rows were checked for orphans.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'snippets_user_id_profiles_fkey'
      and conrelid = 'public.snippets'::regclass
  ) then
    alter table public.snippets
      add constraint snippets_user_id_profiles_fkey
      foreign key (user_id) references public.profiles(id) on delete cascade;
  end if;
end
$$;

-- 5) Helpful indexes for the public feed and a user's profile list.
create index if not exists snippets_public_created_at_idx
  on public.snippets (created_at desc)
  where is_public = true;

create index if not exists snippets_user_created_at_idx
  on public.snippets (user_id, created_at desc);

-- 6) Keep row ownership checks, but evaluate auth.uid() once per statement.
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Public snippets and own snippets are readable" on public.snippets;
create policy "Public snippets and own snippets are readable"
  on public.snippets for select to anon, authenticated
  using (is_public = true or (select auth.uid()) = user_id);

drop policy if exists "Users can create own snippets" on public.snippets;
create policy "Users can create own snippets"
  on public.snippets for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own snippets" on public.snippets;
create policy "Users can update own snippets"
  on public.snippets for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own snippets" on public.snippets;
create policy "Users can delete own snippets"
  on public.snippets for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 7) These SECURITY DEFINER functions are trigger/internal helpers, not public RPCs.
--    Revoking direct invocation does not remove the existing auth.users trigger.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.increment_snippet_view(text) from public, anon, authenticated;

commit;

-- Quick verification after running:
-- select column_name, data_type, is_generated, generation_expression
-- from information_schema.columns
-- where table_schema='public' and table_name='snippets'
--   and column_name in ('is_public','visibility');
-- select count(*) as snippet_count from public.snippets;
