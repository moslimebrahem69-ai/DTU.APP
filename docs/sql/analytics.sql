-- سجل الزيارات وأحداث التطبيق + تقارير لوحة «التحليلات».
-- شغّل الملف ده مرة واحدة في Supabase (SQL Editor).
-- آمن لو شغّلته أكتر من مرة: كل جملة إما if not exists أو create or replace.
-- لو لسه ما شغّلتش docs/sql/gap-log.sql، الأجزاء اللي بتقرا جدول الأسئلة
-- بتتخطى لوحدها من غير ما الملف يفشل.

-- ── ١. جدول الأحداث ──────────────────────────────────────────────────────
create table if not exists public.app_events (
  id          bigserial   primary key,
  kind        text        not null check (kind in ('view', 'gate_view', 'gate_submit', 'error')),
  path        text        not null default '/',
  visitor_id  text        not null,
  session_id  text        not null,
  w           integer,
  h           integer,
  standalone  boolean     not null default false,
  meta        jsonb,
  ts          timestamptz not null default now()
);

create index if not exists app_events_ts_idx      on public.app_events (ts desc);
create index if not exists app_events_kind_ts_idx on public.app_events (kind, ts desc);
create index if not exists app_events_path_idx    on public.app_events (path);
create index if not exists app_events_visitor_idx on public.app_events (visitor_id, ts);

-- الكتابة من التطبيق بالـ anon key، والقراءة للوحة الأدمن بنفس المفتاح.
-- مفيش أي بيانات شخصية في الجدول: معرّفات عشوائية ومسار الصفحة وبس.
alter table public.app_events enable row level security;

drop policy if exists app_events_insert on public.app_events;
create policy app_events_insert on public.app_events for insert with check (true);

drop policy if exists app_events_select on public.app_events;
create policy app_events_select on public.app_events for select using (true);

grant insert, select on public.app_events to anon, authenticated;
grant usage, select on sequence public.app_events_id_seq to anon, authenticated;

-- ── ٢. تقرير فترة واحدة: كل الأرقام اللي اللوحة بتعرضها في نداء واحد ─────
create or replace function public.app_report(p_days integer default 7)
returns jsonb
language sql
stable
as $$
  with win as (
    select * from public.app_events where ts >= now() - (greatest(p_days, 1) || ' days')::interval
  ),
  totals as (
    select count(*) filter (where kind = 'view')                       as views,
           count(distinct visitor_id) filter (where kind = 'view')     as visitors,
           count(distinct visitor_id) filter (where kind = 'gate_submit') as joined
    from win
  ),
  daily as (
    select ts::date                                                   as day,
           count(*) filter (where kind = 'view')                       as views,
           count(distinct visitor_id) filter (where kind = 'view')      as visitors
    from win
    group by 1
    order by 1
  ),
  pages as (
    select path,
           count(*)                    as views,
           count(distinct visitor_id)  as visitors
    from win
    where kind = 'view'
    group by path
    order by views desc
    limit 12
  ),
  install as (
    select standalone,
           count(distinct visitor_id) as visitors
    from win
    where kind = 'view'
    group by standalone
  ),
  gate as (
    select kind, count(*) as events, count(distinct visitor_id) as visitors
    from win
    where kind in ('gate_view', 'gate_submit')
    group by kind
  ),
  errs as (
    select ts, path, meta from win where kind = 'error' order by ts desc limit 12
  )
  select jsonb_build_object(
    'days', greatest(p_days, 1),
    'totals', (select to_jsonb(t) from totals t),
    'daily', (select coalesce(jsonb_agg(to_jsonb(d) order by d.day), '[]'::jsonb) from daily d),
    'pages', (select coalesce(jsonb_agg(to_jsonb(p) order by p.views desc), '[]'::jsonb) from pages p),
    'install', (select coalesce(jsonb_agg(to_jsonb(i)), '[]'::jsonb) from install i),
    'gate', (select coalesce(jsonb_agg(to_jsonb(g)), '[]'::jsonb) from gate g),
    'errors', (select coalesce(jsonb_agg(to_jsonb(e) order by e.ts desc), '[]'::jsonb) from errs e)
  );
$$;

grant execute on function public.app_report(integer) to anon, authenticated;

-- ── ٣. الرجوع: رجع تاني اليوم اللي بعده؟ وفي نفس الأسبوع؟ ────────────────
create or replace view public.app_returning as
  with per_visitor as (
    select visitor_id,
           min(ts)::date            as first_day,
           max(ts)::date            as last_day,
           count(distinct ts::date) as active_days
    from public.app_events
    where kind = 'view'
    group by visitor_id
  )
  select count(*)                                    as visitors,
         count(*) filter (where last_day > first_day) as came_back,
         count(*) filter (where active_days >= 2)     as two_days_or_more
  from per_visitor;

create or replace view public.app_retention as
  with days as (
    select distinct visitor_id, ts::date as day
    from public.app_events
    where kind = 'view'
  ),
  firsts as (
    select visitor_id, min(day) as first_day from days group by visitor_id
  )
  select f.first_day,
         count(*) as visitors,
         count(*) filter (
           where exists (
             select 1 from days d
             where d.visitor_id = f.visitor_id and d.day = f.first_day + 1
           )
         ) as next_day,
         count(*) filter (
           where exists (
             select 1 from days d
             where d.visitor_id = f.visitor_id and d.day > f.first_day and d.day <= f.first_day + 7
           )
         ) as within_week
  from firsts f
  group by f.first_day
  order by f.first_day desc;

grant select on public.app_returning, public.app_retention to anon, authenticated;

-- ── ٤. أسئلة حنكش (بتتخطى لو جدول الفجوات لسه ما اتعملش) ─────────────────
do $$
begin
  if to_regclass('public.hanaksh_gap_log') is null then
    raise notice 'hanaksh_gap_log لسه ما اتعملش: شغّل docs/sql/gap-log.sql وبعدين شغّل الملف ده تاني.';
    return;
  end if;

  execute $v$
    create or replace view public.hanaksh_questions_top as
      select question, main_class, sub_class, repeat_count, state, last_seen
      from public.hanaksh_gap_log
      order by repeat_count desc, last_seen desc
  $v$;

  execute $v$
    create or replace view public.hanaksh_gap_only as
      select question, main_class, sub_class, university, state, repeat_count, last_seen
      from public.hanaksh_gap_log
      where state <> 'covered'
      order by repeat_count desc, last_seen desc
  $v$;

  execute $v$
    create or replace view public.hanaksh_gap_topics as
      select coalesce(main_class, '—')                          as main_class,
             count(*)                                           as questions,
             sum(repeat_count)                                  as asked,
             sum(case when state = 'covered' then 0 else 1 end)  as gaps
      from public.hanaksh_gap_log
      group by 1
      order by asked desc
  $v$;

  execute 'grant select on public.hanaksh_questions_top, public.hanaksh_gap_only, public.hanaksh_gap_topics to anon, authenticated';
end $$;
