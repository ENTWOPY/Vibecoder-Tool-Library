create table public.library_review (
  target text primary key,
  github_id bigint not null,
  repo text not null,
  revision text,
  reasons text[] not null check (cardinality(reasons)>0),
  submitted_at timestamptz not null default now(),
  decision text not null default 'pending' check (decision in ('pending','approved','rejected')),
  reviewer_note text
);
alter table public.library_review enable row level security;
revoke all on public.library_review from public, anon, authenticated, service_role;
grant insert on public.library_review to service_role;

create function public.limit_library_review() returns trigger language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(6102402);
 if (select count(*) from public.library_review where submitted_at>now()-interval '1 day')>=60
 or (select count(*) from public.library_review where decision='pending')>=500 then
   raise exception 'Review queue full' using errcode='PT429';
 end if;
 return new;
end $$;
create trigger review_limit before insert on public.library_review
for each row execute function public.limit_library_review();
