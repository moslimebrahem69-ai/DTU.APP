alter table public.drive_seen_files add column if not exists baseline boolean not null default false;

update public.drive_seen_files f set baseline = true from public.drive_watch w where w.folder_id = f.folder_id and w.baseline_done and f.baseline = false and f.first_seen_at = (select min(g.first_seen_at) from public.drive_seen_files g where g.folder_id = f.folder_id);

create or replace function public.drive_seen_mark_baseline() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce((select not w.baseline_done from public.drive_watch w where w.folder_id = new.folder_id), false) then
    new.baseline := true;
  end if;
  return new;
end;
$$;

drop trigger if exists drive_seen_mark_baseline_trg on public.drive_seen_files;
create trigger drive_seen_mark_baseline_trg before insert on public.drive_seen_files for each row execute function public.drive_seen_mark_baseline();

create or replace function public.drive_feed(p_folders text[] default null, p_limit integer default 40) returns table (file_id text, folder_id text, name text, first_seen_at timestamptz) language sql security definer set search_path = public as $$
  select f.file_id, f.folder_id, f.name, f.first_seen_at from public.drive_seen_files f where coalesce(array_length(p_folders, 1), 0) > 0 and f.folder_id = any (p_folders) and not f.baseline order by f.first_seen_at desc limit greatest(1, least(coalesce(p_limit, 40), 200));
$$;

revoke all on function public.drive_feed(text[], integer) from public;
grant execute on function public.drive_feed(text[], integer) to anon, authenticated;
