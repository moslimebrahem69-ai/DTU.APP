-- عدّاد تثبيت التطبيق (PWA) + المستخدمين النشطين.
-- شغّل الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- آمن لو شغّلته أكتر من مرة: كل جملة if not exists / create or replace.
--
-- الفكرة:
--   * صف واحد لكل جهاز/طالب في app_installs، ومفتاحه device_key، فالتكرار
--     مستحيل على مستوى قاعدة البيانات نفسها (مش على مستوى الواجهة).
--   * التطبيق بيسجّل التثبيت مرتين: أول ما المتصفح يطلق appinstalled، وأي
--     زيارة بعد كده والتطبيق مفتوح في وضع standalone (كده التثبيت اللي حصل
--     قبل ما الميزة تنشر بيتلقط من الزيارة اللي بعده).
--   * القراءة من دالة واحدة بس: install_stats(). مفيش select مباشر على الجدول
--     من الواجهة.

-- ── ١. الجدول ────────────────────────────────────────────────────────────
create table if not exists public.app_installs (
  device_key text        primary key,
  source     text        not null default 'standalone' check (source in ('event', 'standalone')),
  standalone boolean     not null default true,
  platform   text,
  year_id    text,
  dept_id    text,
  section    integer,
  is_test    boolean     not null default false,
  first_seen timestamptz not null default now(),
  last_seen  timestamptz not null default now()
);

create index if not exists app_installs_first_seen_idx on public.app_installs (first_seen desc);
create index if not exists app_installs_year_idx       on public.app_installs (year_id, dept_id);

-- مفيش policy للقراءة ولا للكتابة: الطالب مش بيلمس الجدول مباشرة،
-- الكتابة والقراءة بيمرّوا من الدالتين اللي تحت (security definer).
alter table public.app_installs enable row level security;
revoke all on table public.app_installs from anon, authenticated;

-- ── ٢. تسجيل تثبيت ───────────────────────────────────────────────────────
-- p_key: "u:<معرّف الجلسة المجهولة>" لو فيه جلسة، وإلا "v:<معرّف الزائر>".
-- نفس الطالب على نفس الجهاز = نفس المفتاح = صف واحد، مهما فتح التطبيق.
create or replace function public.record_app_install(
  p_key        text,
  p_source     text    default 'standalone',
  p_standalone boolean default true,
  p_platform   text    default null,
  p_year       text    default null,
  p_dept       text    default null,
  p_section    integer default null,
  p_test       boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_key is null or length(p_key) < 8 or length(p_key) > 200 then
    return;
  end if;

  insert into public.app_installs as i
    (device_key, source, standalone, platform, year_id, dept_id, section, is_test)
  values
    (p_key,
     case when p_source = 'event' then 'event' else 'standalone' end,
     coalesce(p_standalone, true),
     left(coalesce(p_platform, ''), 160),
     nullif(p_year, ''),
     nullif(p_dept, ''),
     p_section,
     coalesce(p_test, false))
  on conflict (device_key) do update
    set last_seen  = now(),
        -- أول إشارة حقيقية من المتصفح (appinstalled) بتغلب إشارة الزيارة
        source     = case when i.source = 'standalone' and excluded.source = 'event'
                          then 'event' else i.source end,
        standalone = i.standalone or excluded.standalone,
        platform   = coalesce(nullif(i.platform, ''), excluded.platform),
        -- البيانات اللي كانت ناقصة وقت التثبيت بتتكمّل أول ما الطالب يسجّل
        year_id    = coalesce(excluded.year_id, i.year_id),
        dept_id    = coalesce(excluded.dept_id, i.dept_id),
        section    = coalesce(excluded.section, i.section),
        is_test    = i.is_test;
end;
$$;

revoke all on function public.record_app_install(text, text, boolean, text, text, text, integer, boolean) from public;
grant execute on function public.record_app_install(text, text, boolean, text, text, text, integer, boolean)
  to anon, authenticated;

-- ── ٣. أرقام اللوحة ──────────────────────────────────────────────────────
create or replace function public.install_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_out   jsonb;
  v_act   jsonb := '{}'::jsonb;
begin
  with live as (
    select * from public.app_installs where not is_test
  )
  select jsonb_build_object(
    'total',      (select count(*) from live),
    'new_7d',     (select count(*) from live where first_seen > now() - interval '7 days'),
    'new_30d',    (select count(*) from live where first_seen > now() - interval '30 days'),
    'today',      (select count(*) from live where first_seen >= date_trunc('day', now())),
    'from_event', (select count(*) from live where source = 'event'),
    'no_profile', (select count(*) from live where year_id is null),
    'since',      (select min(first_seen) from live),
    'by_year',    (
      select coalesce(jsonb_agg(jsonb_build_object('year_id', y.year_id, 'installs', y.n) order by y.n desc), '[]'::jsonb)
      from (
        select coalesce(year_id, 'unknown') as year_id, count(*) as n
        from live group by 1
      ) y
    ),
    'by_dept',    (
      select coalesce(jsonb_agg(jsonb_build_object('year_id', d.year_id, 'dept_id', d.dept_id, 'installs', d.n) order by d.n desc), '[]'::jsonb)
      from (
        select coalesce(year_id, 'unknown') as year_id,
               coalesce(dept_id, 'unknown') as dept_id,
               count(*) as n
        from live group by 1, 2
      ) d
    )
  ) into v_out;

  -- المستخدمين النشطين من سجل الزيارات نفسه (بيغطي اللي كانوا مثبّتين قبل
  -- ما العدّاد يشتغل: الرقم ده مش مبني على التثبيت).
  if to_regclass('public.app_events') is not null then
    select jsonb_build_object(
      'today', (
        select count(distinct visitor_id) from public.app_events
        where kind = 'view' and ts >= date_trunc('day', now())
      ),
      'week', (
        select count(distinct visitor_id) from public.app_events
        where kind = 'view' and ts >= now() - interval '7 days'
      ),
      'daily', (
        select coalesce(jsonb_agg(jsonb_build_object('day', x.day, 'visitors', x.n) order by x.day), '[]'::jsonb)
        from (
          select ts::date as day, count(distinct visitor_id) as n
          from public.app_events
          where kind = 'view' and ts >= current_date - 13
          group by 1
        ) x
      )
    ) into v_act;
  end if;

  return v_out || jsonb_build_object('active', v_act);
end;
$$;

revoke all on function public.install_stats() from public;
grant execute on function public.install_stats() to anon, authenticated;
