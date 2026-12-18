-- Kyamzz Snippet: idempotent hardening for README, image previews and engagement stats.
-- Safe to run whether the first stats migration has already been applied or not.

alter table public.snippets
  add column if not exists readme_md text not null default '',
  add column if not exists preview_image_url text,
  add column if not exists view_count bigint not null default 0,
  add column if not exists copy_count bigint not null default 0,
  add column if not exists download_count bigint not null default 0;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'snippets_readme_md_length' and conrelid = 'public.snippets'::regclass) then
    alter table public.snippets add constraint snippets_readme_md_length check (char_length(readme_md) <= 30000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'snippets_preview_image_url_format' and conrelid = 'public.snippets'::regclass) then
    alter table public.snippets add constraint snippets_preview_image_url_format check (
      preview_image_url is null or
      (preview_image_url ~* '^https?://' and char_length(preview_image_url) <= 2048)
    );
  end if;
end $$;

create table if not exists public.snippet_events (
  id bigint generated always as identity primary key,
  snippet_id uuid not null references public.snippets(id) on delete cascade,
  visitor_key uuid not null,
  event_type text not null check (event_type in ('view','copy','download')),
  event_day date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  constraint snippet_events_once_per_day unique (snippet_id, visitor_key, event_type, event_day)
);

create index if not exists snippet_events_snippet_created_idx
  on public.snippet_events (snippet_id, created_at desc);

alter table public.snippet_events enable row level security;
revoke all on public.snippet_events from anon, authenticated;
grant usage, select on sequence public.snippet_events_id_seq to service_role;

create or replace function public.record_snippet_event(
  p_snippet_id uuid,
  p_action text,
  p_visitor_key uuid
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer;
begin
  if p_action is null or p_action not in ('view','copy','download') then
    raise exception 'Invalid event type';
  end if;
  if p_snippet_id is null or p_visitor_key is null then
    raise exception 'Missing event identifiers';
  end if;

  insert into public.snippet_events (snippet_id, visitor_key, event_type)
  select s.id, p_visitor_key, p_action
  from public.snippets s
  where s.id = p_snippet_id
    and (s.visibility = 'public' or coalesce(s.is_public, false) = true)
  on conflict (snippet_id, visitor_key, event_type, event_day) do nothing;

  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then
    return false;
  end if;

  if p_action = 'view' then
    update public.snippets set view_count = view_count + 1 where id = p_snippet_id;
  elsif p_action = 'copy' then
    update public.snippets set copy_count = copy_count + 1 where id = p_snippet_id;
  else
    update public.snippets set download_count = download_count + 1 where id = p_snippet_id;
  end if;
  return true;
end;
$$;

revoke all on function public.record_snippet_event(uuid,text,uuid) from public;
grant execute on function public.record_snippet_event(uuid,text,uuid) to anon, authenticated;

comment on column public.snippets.readme_md is 'Sanitized Markdown source displayed as snippet documentation.';
comment on column public.snippets.preview_image_url is 'Optional HTTP(S) image URL for the snippet preview.';
comment on column public.snippets.view_count is 'Unique public views per browser per UTC day.';
comment on column public.snippets.copy_count is 'Successful code copy actions.';
comment on column public.snippets.download_count is 'Successful code download actions.';
