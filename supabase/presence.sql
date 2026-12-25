-- عدّاد الحضور المجهول — شغّل الكتلة دي مرة واحدة في Supabase SQL Editor
create table if not exists public.presence_tabs (
  sid text primary key,
  seen_at timestamptz not null default now()
);
create index if not exists presence_tabs_seen_at_idx on public.presence_tabs (seen_at);

create table if not exists public.presence_peak (
  day date primary key,
  peak integer not null default 0
);

alter table public.presence_tabs enable row level security;
alter table public.presence_peak enable row level security;
-- من غير أي policy: محدش يقدر يقرأ الجداول دي مباشرة بالـ anon key

create or replace function public.presence_ping(p_sid text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  live integer;
begin
  if p_sid is null or length(p_sid) < 8 or length(p_sid) > 100 then
    return;
  end if;

  insert into presence_tabs (sid, seen_at) values (p_sid, now())
    on conflict (sid) do update set seen_at = now();

  delete from presence_tabs where seen_at < now() - interval '10 minutes';

  select count(*) into live
    from presence_tabs where seen_at > now() - interval '90 seconds';

  insert into presence_peak (day, peak) values (current_date, live)
    on conflict (day) do update set peak = greatest(presence_peak.peak, excluded.peak);
end;
$$;

create or replace function public.presence_stats()
returns table (live integer, peak integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  l integer;
  p integer;
begin
  if coalesce(auth.role(), '') <> 'authenticated' then
    raise exception 'not allowed';
  end if;

  select count(*) into l
    from presence_tabs where seen_at > now() - interval '90 seconds';

  insert into presence_peak (day, peak) values (current_date, l)
    on conflict (day) do update set peak = greatest(presence_peak.peak, excluded.peak);

  select coalesce(max(peak), 0) into p from presence_peak where day = current_date;

  return query select l, p;
end;
$$;

revoke all on function public.presence_ping(text) from public;
revoke all on function public.presence_stats() from public;
grant execute on function public.presence_ping(text) to anon, authenticated;
grant execute on function public.presence_stats() to authenticated;
