-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · مشروعي  |  projects + project_parts + project_tasks
-- Paste once into the Supabase SQL Editor (project dtu-learning-hub).
-- Safe to paste a second time: every statement is guarded.
--
-- الوصول: المنصة مفيش فيها تسجيل دخول للطالب، فكل حاجة بتخص الطالب بتتخزن
-- محلياً في متصفحه (زي ملف الطالب نفسه). عشان المشاريع تفضل معاه على أي جهاز
-- وتبقى صفوفه هو بس، التطبيق بيولّد مفتاح عشوائي مرة واحدة، بيحفظه في المتصفح،
-- وبيبعته مع كل طلب في هيدر اسمه x-student-key. السياسات تحت بتقارن عمود
-- student_key بالمفتاح اللي جاي في الهيدر: الطالب بيشوف ويكتب صفوفه هو، وأي
-- طلب من غير المفتاح بيرجع صفر صفوف.
-- ─────────────────────────────────────────────────────────────────────────────

-- المفتاح اللي جاي مع الطلب (فاضي لو الطلب مش من التطبيق)
create or replace function public.dtu_student_key()
returns text
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('request.headers', true), '')::json ->> 'x-student-key',
    ''
  )
$$;

grant execute on function public.dtu_student_key() to anon, authenticated;

-- ── الجداول ─────────────────────────────────────────────────────────────────

create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  student_key text not null,
  title       text not null,
  kind        text not null default 'course',
  course      text,
  status      text not null default 'idea',
  due_date    date,
  description text,
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- kind: course = مشروع مقرر، personal = مشروع شخصي، graduation = مشروع تخرج
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'projects_kind_check') then
    alter table public.projects
      add constraint projects_kind_check check (kind in ('course', 'personal', 'graduation'));
  end if;
end $$;

-- status: idea = فكرة، active = شغال، paused = متوقف، done = خلص
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'projects_status_check') then
    alter table public.projects
      add constraint projects_status_check check (status in ('idea', 'active', 'paused', 'done'));
  end if;
end $$;

create table if not exists public.project_parts (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name       text not null,
  qty        numeric(10, 2) not null default 1,
  unit_price numeric(12, 2) not null default 0,
  store      text,
  url        text,
  bought     boolean not null default false,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'project_parts_qty_check') then
    alter table public.project_parts
      add constraint project_parts_qty_check check (qty > 0);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'project_parts_price_check') then
    alter table public.project_parts
      add constraint project_parts_price_check check (unit_price >= 0);
  end if;
end $$;

create table if not exists public.project_tasks (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title      text not null,
  due_date   date,
  done       boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists projects_student_idx on public.projects (student_key, created_at desc);
create index if not exists project_parts_project_idx on public.project_parts (project_id, created_at);
create index if not exists project_tasks_project_idx on public.project_tasks (project_id, created_at);

-- updated_at بيتحدّث لوحده مع أي تعديل على المشروع
create or replace function public.projects_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch
  before update on public.projects
  for each row execute function public.projects_touch_updated_at();

-- ── الصلاحيات ───────────────────────────────────────────────────────────────

alter table public.projects      enable row level security;
alter table public.project_parts enable row level security;
alter table public.project_tasks enable row level security;

-- مشاريع: صفوف الطالب اللي مفتاحه في الهيدر بس
drop policy if exists "projects_own" on public.projects;
create policy "projects_own" on public.projects
  for all
  to anon, authenticated
  using (student_key = public.dtu_student_key())
  with check (student_key = public.dtu_student_key());

-- مكونات المشروع: مربوطة بمشروع من مشاريع الطالب نفسه
drop policy if exists "project_parts_own" on public.project_parts;
create policy "project_parts_own" on public.project_parts
  for all
  to anon, authenticated
  using (
    project_id in (select id from public.projects where student_key = public.dtu_student_key())
  )
  with check (
    project_id in (select id from public.projects where student_key = public.dtu_student_key())
  );

-- مهام المشروع: نفس القاعدة
drop policy if exists "project_tasks_own" on public.project_tasks;
create policy "project_tasks_own" on public.project_tasks
  for all
  to anon, authenticated
  using (
    project_id in (select id from public.projects where student_key = public.dtu_student_key())
  )
  with check (
    project_id in (select id from public.projects where student_key = public.dtu_student_key())
  );

grant select, insert, update, delete on public.projects      to anon, authenticated;
grant select, insert, update, delete on public.project_parts to anon, authenticated;
grant select, insert, update, delete on public.project_tasks to anon, authenticated;
