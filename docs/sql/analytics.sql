-- سجل الزيارات وأحداث التطبيق + تقارير لوحة «التحليلات».
-- شغّل الملف ده مرة واحدة في Supabase (SQL Editor).
-- آمن لو شغّلته أكتر من مرة: كل جملة إما if not exists أو create or replace
-- أو drop ... if exists قبل الإنشاء.
-- لو لسه ما شغّلتش docs/sql/gap-log.sql، الجزء اللي بيقرا جدول الأسئلة
-- بيتخطى لوحده من غير ما الملف يفشل.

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

-- ── ٢. تقرير نافذة واحدة: كل أرقام اللوحة في نداء واحد ───────────────────
-- p_from / p_to : حدود النافذة. null في أي طرف = مفتوح (كل الفترة).
-- p_group       : day | week | month — تجميع السلسلة الزمنية.
-- بيرجّع كمان نفس الأرقام للفترة اللي قبلها بنفس الطول، عشان أسهم الاتجاه.
drop function if exists public.app_report(integer);
drop function if exists public.app_report(timestamptz, timestamptz, text);

create or replace function public.app_report(
  p_from  timestamptz default null,
  p_to    timestamptz default null,
  p_group text        default 'day'
)
returns jsonb
language plpgsql
stable
as $$
declare
  v_from  timestamptz := coalesce(p_from, '-infinity'::timestamptz);
  v_to    timestamptz := coalesce(p_to, now());
  v_span  interval    := case when p_from is null then null else v_to - p_from end;
  v_unit  text        := case when p_group in ('week', 'month') then p_group else 'day' end;
  v_out   jsonb;
  v_q     jsonb := '[]'::jsonb;
  v_g     jsonb := '[]'::jsonb;
  v_t     jsonb := '[]'::jsonb;
begin
  with win as (
    select * from public.app_events where ts >= v_from and ts < v_to
  ),
  prev as (
    select * from public.app_events
    where v_span is not null
      and ts >= p_from - v_span
      and ts < p_from
  ),
  totals as (
    select count(*) filter (where kind = 'view')                            as views,
           count(distinct visitor_id) filter (where kind = 'view')          as visitors,
           count(distinct session_id) filter (where kind = 'view')          as sessions,
           count(distinct visitor_id) filter (where kind = 'gate_submit')   as joined
    from win
  ),
  prev_totals as (
    select count(*) filter (where kind = 'view')                            as views,
           count(distinct visitor_id) filter (where kind = 'view')          as visitors,
           count(distinct session_id) filter (where kind = 'view')          as sessions
    from prev
  ),
  single as (
    select count(*) as visitors from (
      select visitor_id from win where kind = 'view'
      group by visitor_id having count(distinct path) = 1
    ) x
  ),
  prev_single as (
    select count(*) as visitors from (
      select visitor_id from prev where kind = 'view'
      group by visitor_id having count(distinct path) = 1
    ) x
  ),
  prev_days as (
    select distinct visitor_id, ts::date as day from prev where kind = 'view'
  ),
  prev_firsts as (
    select visitor_id, min(day) as first_day from prev_days group by visitor_id
  ),
  prev_ret as (
    select count(*) as visitors,
           count(*) filter (
             where exists (
               select 1 from prev_days d
               where d.visitor_id = f.visitor_id and d.day = f.first_day + 1
             )
           ) as next_day
    from prev_firsts f
  ),
  series_raw as (
    select date_trunc(v_unit, ts)::date                                as bucket,
           count(*) filter (where kind = 'view')                        as views,
           count(distinct visitor_id) filter (where kind = 'view')      as visitors,
           count(distinct session_id) filter (where kind = 'view')      as sessions
    from win
    group by 1
    order by 1 desc
    limit 400
  ),
  -- كل فترة: كام زائر شاف صفحة واحدة بس فيها (مؤشر «مش لاقي حاجة»)
  single_bucket as (
    select bucket, count(*) as single from (
      select date_trunc(v_unit, ts)::date as bucket, visitor_id
      from win where kind = 'view'
      group by 1, 2 having count(distinct path) = 1
    ) x group by bucket
  ),
  series as (
    select r.bucket, r.views, r.visitors, r.sessions, coalesce(s.single, 0) as single
    from series_raw r left join single_bucket s on s.bucket = r.bucket
    order by r.bucket asc
  ),
  pages as (
    select path,
           count(*)                   as views,
           count(distinct visitor_id) as visitors
    from win
    where kind = 'view'
    group by path
    order by views desc
    limit 12
  ),
  install as (
    select standalone, count(distinct visitor_id) as visitors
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
  ),
  days as (
    select distinct visitor_id, ts::date as day from win where kind = 'view'
  ),
  firsts as (
    select visitor_id, min(day) as first_day from days group by visitor_id
  ),
  ret as (
    select count(*) as visitors,
           count(*) filter (
             where exists (
               select 1 from days d
               where d.visitor_id = f.visitor_id and d.day = f.first_day + 1
             )
           ) as next_day,
           count(*) filter (
             where exists (
               select 1 from days d
               where d.visitor_id = f.visitor_id
                 and d.day > f.first_day and d.day <= f.first_day + 7
             )
           ) as within_week
    from firsts f
  )
  select jsonb_build_object(
    'totals', (select to_jsonb(t) from totals t),
    'prev', (select to_jsonb(p) from prev_totals p),
    'single_page', (select visitors from single),
    'prev_single_page', (select visitors from prev_single),
    'prev_returning', (select to_jsonb(r) from prev_ret r),
    'series', (select coalesce(jsonb_agg(to_jsonb(s) order by s.bucket), '[]'::jsonb) from series s),
    'series_truncated', (select count(*) >= 400 from series_raw),
    'pages', (select coalesce(jsonb_agg(to_jsonb(p) order by p.views desc), '[]'::jsonb) from pages p),
    'install', (select coalesce(jsonb_agg(to_jsonb(i)), '[]'::jsonb) from install i),
    'gate', (select coalesce(jsonb_agg(to_jsonb(g)), '[]'::jsonb) from gate g),
    'errors', (select coalesce(jsonb_agg(to_jsonb(e) order by e.ts desc), '[]'::jsonb) from errs e),
    'returning', (select to_jsonb(r) from ret r),
    'group', v_unit
  )
  into v_out;

  -- الأسئلة: بتتفلتر بآخر مرة اتسأل فيها. جدول الفجوات ما فيهوش تاريخ لكل
  -- تكرار، فده أدق حاجة متاحة من غير ما نغيّر شكل الجدول.
  if to_regclass('public.hanaksh_gap_log') is not null then
    execute $q$
      select coalesce(jsonb_agg(t order by t.repeat_count desc), '[]'::jsonb) from (
        select question, main_class, sub_class, repeat_count, state
        from public.hanaksh_gap_log
        where last_seen >= $1 and last_seen < $2
        order by repeat_count desc, last_seen desc
        limit 12
      ) t
    $q$ into v_q using v_from, v_to;

    execute $q$
      select coalesce(jsonb_agg(t order by t.repeat_count desc), '[]'::jsonb) from (
        select question, main_class, sub_class, repeat_count, state
        from public.hanaksh_gap_log
        where last_seen >= $1 and last_seen < $2 and state <> 'covered'
        order by repeat_count desc, last_seen desc
        limit 12
      ) t
    $q$ into v_g using v_from, v_to;

    execute $q$
      select coalesce(jsonb_agg(t order by t.asked desc), '[]'::jsonb) from (
        select coalesce(main_class, '—')                         as main_class,
               count(*)                                          as questions,
               sum(repeat_count)                                 as asked,
               sum(case when state = 'covered' then 0 else 1 end) as gaps
        from public.hanaksh_gap_log
        where last_seen >= $1 and last_seen < $2
        group by 1
        order by asked desc
        limit 8
      ) t
    $q$ into v_t using v_from, v_to;
  end if;

  return v_out || jsonb_build_object('questions', v_q, 'gaps', v_g, 'topics', v_t);
end;
$$;

grant execute on function public.app_report(timestamptz, timestamptz, text) to anon, authenticated;

-- ── ٣. views للاستعلام اليدوي من محرر SQL (اللوحة بتستخدم الدالة فوق) ─────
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

-- ── ٤. أسئلة حنكش كـ views (بتتخطى لو جدول الفجوات لسه ما اتعملش) ────────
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

  -- مفيش grant للـanon/authenticated هنا: الـviews دي فيها نص أسئلة الطلبة،
  -- والقراءة بقت من الـSQL Editor بس. شوف docs/sql/gap-log-rls.sql.
end $$;
