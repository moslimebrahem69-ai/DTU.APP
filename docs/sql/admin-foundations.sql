-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · أسس لوحة الإدارة  |  admin-foundations.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- كل جملة محمية (if not exists / add column if not exists / on conflict)،
-- فالتشغيل التاني مش بيبوظ حاجة.
--
-- اللي بيعمله، أربع أسس للشاشات الأربعة اللي لسه من غير بيانات:
--   1. students: سجل الطلبة اللي بيتكتب أول مرة الطالب يفتح التطبيق.
--   2. roles + user_roles: الأدوار والصلاحيات، بدل حساب أدمن واحد بالإيميل.
--   3. notification_templates: قوالب الإشعارات، بدل كتابة كل إشعار من الأول.
--   4. materials.status: حالة لكل ماتريال (منشور / مستني مراجعة / مرفوض)
--      عشان شاشة المراجعة والاعتماد تبقى طابور حقيقي.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) سجل الطلبة ─────────────────────────────────────────────────────────────
-- صف واحد لكل حساب. الاسم والفرقة والقسم بيتكتبوا من شاشة البيانات في
-- التطبيق، والـ id هو نفس معرّف الحساب في auth.users.
create table if not exists public.students (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  full_name      text,
  email          text,
  phone          text,
  university_id  uuid references public.universities(id) on delete set null,
  faculty_slug   text,
  department     text,
  year           text,
  section        text,
  -- آخر مرة الطالب فتح فيها التطبيق: بيها بنقول نشط ولا لأ من غير ما نسأله.
  last_active_at timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists students_created_idx on public.students (created_at desc);
create index if not exists students_dept_idx    on public.students (department, year);
create index if not exists students_active_idx  on public.students (last_active_at desc);

alter table public.students enable row level security;

drop policy if exists students_read_own on public.students;
create policy students_read_own on public.students
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists students_write_own on public.students;
create policy students_write_own on public.students
  for insert to authenticated with check (user_id = auth.uid() or public.is_admin());

drop policy if exists students_update_own on public.students;
create policy students_update_own on public.students
  for update to authenticated using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- 2) الأدوار والصلاحيات ────────────────────────────────────────────────────
create table if not exists public.roles (
  id          uuid primary key default gen_random_uuid(),
  key         text unique not null,
  name        text not null,
  -- الصلاحيات كقايمة أسماء: materials.review، exams.publish، notify.send،
  -- academic.edit، students.read، audit.read
  permissions text[] not null default '{}',
  created_at  timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id  uuid not null references auth.users(id) on delete cascade,
  role_id  uuid not null references public.roles(id) on delete cascade,
  granted_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

insert into public.roles (key, name, permissions) values
  ('admin', 'إدارة', array['materials.review','exams.publish','notify.send','academic.edit','students.read','audit.read','trainings.edit'])
on conflict (key) do nothing;

insert into public.roles (key, name, permissions) values
  ('reviewer', 'مراجع محتوى', array['materials.review','audit.read'])
on conflict (key) do nothing;

-- الأدمن الحالي بياخد دور الإدارة مرة واحدة، عشان الشاشة تبقى حقيقية من أول تشغيل.
insert into public.user_roles (user_id, role_id)
select u.id, r.id
from auth.users u cross join public.roles r
where u.email = 'mos55@dtu.app' and r.key = 'admin'
on conflict do nothing;

alter table public.roles enable row level security;
alter table public.user_roles enable row level security;

drop policy if exists roles_read on public.roles;
create policy roles_read on public.roles for select to authenticated using (true);
drop policy if exists roles_write on public.roles;
create policy roles_write on public.roles for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists user_roles_read on public.user_roles;
create policy user_roles_read on public.user_roles for select to authenticated using (public.is_admin() or user_id = auth.uid());
drop policy if exists user_roles_write on public.user_roles;
create policy user_roles_write on public.user_roles for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- دالة واحدة تتحقق من صلاحية: بتُستخدم في RLS وفي التطبيق.
create or replace function public.has_permission(perm text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid() and perm = any (r.permissions)
  );
$$;

grant execute on function public.has_permission(text) to authenticated;

-- 3) قوالب الإشعارات ───────────────────────────────────────────────────────
create table if not exists public.notification_templates (
  id         uuid primary key default gen_random_uuid(),
  key        text unique not null,
  title      text not null,
  body       text,
  url        text default '/',
  channel    text not null default 'push' check (channel in ('push','inapp')),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

insert into public.notification_templates (key, title, body, url) values
  ('material_new',   'ماتريال جديد: {{title}}', '{{course}} · {{category}}', '/college'),
  ('exam_new',       'اختبار جديد: {{title}}',  '{{course}} · {{exam_type}}', '/exams'),
  ('training_new',   'تدريب جديد: {{title}}',   '{{provider}} · {{deadline}}', '/trainings'),
  ('announcement',   '{{title}}',                '{{message}}', '/')
on conflict (key) do nothing;

alter table public.notification_templates enable row level security;

drop policy if exists templates_read on public.notification_templates;
create policy templates_read on public.notification_templates for select to authenticated using (true);
drop policy if exists templates_write on public.notification_templates;
create policy templates_write on public.notification_templates for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 4) حالة الماتريال: طابور المراجعة ─────────────────────────────────────────
-- الافتراضي منشور، عشان كل اللي مرفوع قبل كده يفضل ظاهر للطلبة زي ما هو.
alter table public.materials
  add column if not exists status text not null default 'published';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'materials_status_check'
  ) then
    alter table public.materials
      add constraint materials_status_check check (status in ('published','pending','rejected'));
  end if;
end $$;

alter table public.materials
  add column if not exists reviewed_by text,
  add column if not exists reviewed_at timestamptz;

create index if not exists materials_status_idx on public.materials (status, created_at desc);
