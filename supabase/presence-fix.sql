-- إصلاح عدّاد الحضور: presence_stats كان بيرمي خطأ غموض
-- (peak اسمه اسم عمود في presence_peak واسم ناتج في نفس الوقت)
-- شغّل الكتلة دي مرة واحدة في Supabase SQL Editor
create or replace function public.presence_stats()
returns table (live integer, peak integer)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  live_now integer;
  peak_now integer;
begin
  if coalesce(auth.role(), '') <> 'authenticated' then
    raise exception 'not allowed';
  end if;

  select count(*) into live_now
    from presence_tabs t
   where t.seen_at > now() - interval '90 seconds';

  insert into presence_peak as pk (day, peak)
  values (current_date, live_now)
  on conflict (day) do update set peak = greatest(pk.peak, excluded.peak);

  select coalesce(max(pk.peak), 0) into peak_now
    from presence_peak pk
   where pk.day = current_date;

  return query select live_now, peak_now;
end;
$$;

revoke all on function public.presence_stats() from public;
grant execute on function public.presence_stats() to authenticated;
