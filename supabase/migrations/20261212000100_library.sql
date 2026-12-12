create table public.library_entries (
  github_id bigint primary key,
  repo text not null,
  meta jsonb not null,
  added_at timestamptz not null default now()
);
create unique index library_repo on public.library_entries(lower(repo));
alter table public.library_entries enable row level security;
revoke all on public.library_entries from public, anon, authenticated;
grant select, insert on public.library_entries to service_role;

create function public.limit_library_adds() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(6102401);
  if (select count(*) from public.library_entries where added_at > now()-interval '1 day') >= 30
     or (select count(*) from public.library_entries) >= 500 then
    raise exception 'Library submission limit' using errcode='PT429';
  end if;
  return new;
end $$;
create trigger submission_limit before insert on public.library_entries
for each row execute function public.limit_library_adds();
