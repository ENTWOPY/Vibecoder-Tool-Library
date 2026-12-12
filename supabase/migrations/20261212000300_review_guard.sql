-- A resubmission cannot skip an outstanding manual decision.
create function public.guard_library_publication() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select from public.library_review where (github_id=new.github_id or lower(repo)=lower(new.repo)) and decision<>'approved') then
   raise exception 'Review required' using errcode='PT423';
 end if;
 if (new.meta->>'revision') is null or new.meta->>'revision' !~ '^[a-f0-9]{40}$'
 or (new.meta->>'screen') is distinct from 'limited-v1' then
   raise exception 'Missing screening record' using errcode='PT422';
 end if;
 return new;
end $$;
create trigger require_screen before insert on public.library_entries
for each row execute function public.guard_library_publication();
