-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · الهيكل الأكاديمي القابل للتعديل  |  academic-tree.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- كل جملة محمية (if not exists / or replace / on conflict)، فلو شغّلته تاني
-- مش هيبوظ حاجة.
--
-- اللي بيعمله:
--   1. ست جداول: الجامعة، الكلية، الفرقة، الترم، المادة، وماتريال المادة.
--   2. علاقات الأب والابن بمفاتيح أجنبية، وترتيب عرض لكل مستوى.
--   3. RLS: أي طالب مسجّل يقرا، والكتابة للإدارة بس (دالة is_admin).
--   4. بذر الجامعة والكليات والفرق والترمات اللي على الشاشة دلوقتي.
--   5. دالة academic_import_subjects: بترفع المواد من كتالوج التطبيق مرة
--      واحدة، وبتتكرر بأمان (upsert بالاسم جوه الترم).
--
-- الشاشات الستة اللي في اللوحة بتقرا من الكتالوج اللي جوه التطبيق. أول ما
-- الملف ده يتشغّل وتتوصل الشاشات بيه، اللي بيتعدّل من اللوحة هي: اسم جامعة،
-- إضافة كلية، إضافة فرقة أو ترم، اسم مادة، وربط نوع ماتريال بفولدر درايف.
-- ─────────────────────────────────────────────────────────────────────────────

-- 0) مين الإدارة ────────────────────────────────────────────────────────────
-- الأدمن الحالي هو صاحب الحساب mos55@dtu.app. أي حد تاني بيتحقق منه هنا،
-- فمفيش عميل بيقدر يكتب في الشجرة بمجرد إنه مسجّل دخول.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.jwt() ->> 'email', '') in ('mos55@dtu.app');
$$;

-- 1) الجامعة ────────────────────────────────────────────────────────────────
create table if not exists public.universities (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  note        text,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

-- 2) الكلية ─────────────────────────────────────────────────────────────────
create table if not exists public.faculties (
  id             uuid primary key default gen_random_uuid(),
  university_id  uuid not null references public.universities(id) on delete cascade,
  name           text not null,
  -- مفتاح الكتالوج (mechatronics / hvac / ...) عشان الشجرة تربط بينها وبين
  -- المواد اللي في التطبيق من غير ما نعيد كتابة الأسماء.
  slug           text unique,
  has_catalogue  boolean not null default false,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now()
);

-- 3) الفرقة ─────────────────────────────────────────────────────────────────
create table if not exists public.academic_years (
  id          uuid primary key default gen_random_uuid(),
  faculty_id  uuid not null references public.faculties(id) on delete cascade,
  name        text not null,
  ordinal     int  not null default 1,
  created_at  timestamptz not null default now(),
  unique (faculty_id, ordinal)
);

-- 4) الترم ──────────────────────────────────────────────────────────────────
create table if not exists public.semesters (
  id          uuid primary key default gen_random_uuid(),
  year_id     uuid not null references public.academic_years(id) on delete cascade,
  name        text not null,
  ordinal     int  not null default 1,
  created_at  timestamptz not null default now(),
  unique (year_id, ordinal)
);

-- 5) المادة ─────────────────────────────────────────────────────────────────
create table if not exists public.subjects (
  id          uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters(id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now(),
  unique (semester_id, name)
);

-- 6) ماتريال المادة: نوع واحد لكل صف، والفولدر اللي فيه الماتريال دي ────────
-- النوع محصور في الخمسة اللي التطبيق بيعرفها، فمستحيل يتكتب نوع سادس بالغلط.
create table if not exists public.subject_materials (
  subject_id       uuid not null references public.subjects(id) on delete cascade,
  material_type    text not null check (material_type in ('lectures', 'sections', 'sheets', 'exams', 'notes')),
  drive_folder_id  text,
  folder_count     int not null default 0,
  updated_at       timestamptz not null default now(),
  primary key (subject_id, material_type)
);

-- فهارس على مسارات القراءة الفعلية (الشجرة بتنزل من فوق لتحت)
create index if not exists faculties_university_idx on public.faculties (university_id, sort_order);
create index if not exists years_faculty_idx        on public.academic_years (faculty_id, ordinal);
create index if not exists semesters_year_idx       on public.semesters (year_id, ordinal);
create index if not exists subjects_semester_idx    on public.subjects (semester_id, name);

-- 7) RLS: قراءة للطلبة، كتابة للإدارة ───────────────────────────────────────
alter table public.universities      enable row level security;
alter table public.faculties         enable row level security;
alter table public.academic_years    enable row level security;
alter table public.semesters         enable row level security;
alter table public.subjects          enable row level security;
alter table public.subject_materials enable row level security;

do $$
declare t text;
begin
  foreach t in array array['universities','faculties','academic_years','semesters','subjects','subject_materials'] loop
    execute format('drop policy if exists %I_read on public.%I', t, t);
    execute format('create policy %I_read on public.%I for select to authenticated using (true)', t, t);
    execute format('drop policy if exists %I_write on public.%I', t, t);
    execute format('create policy %I_write on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t, t);
  end loop;
end $$;

-- 8) بذر الهيكل اللي على الشاشة دلوقتي ─────────────────────────────────────
insert into public.universities (name, note, sort_order)
select 'الكلية التكنولوجية — DTU', 'المصدر الوحيد للهيكل: كتالوج المواد في التطبيق', 0
where not exists (select 1 from public.universities where name = 'الكلية التكنولوجية — DTU');

with uni as (select id from public.universities order by sort_order limit 1),
seed(slug, name, ord) as (
  values
    ('mechatronics', 'ميكاترونكس', 1),
    ('hvac',         'تبريد وتكييف', 2),
    ('autotronics',  'أوتوترونكس', 3),
    ('manufacturing','اسطمبات وتصنيع', 4),
    ('renewable',    'طاقة متجددة', 5),
    ('it',           'تكنولوجيا المعلومات', 6)
)
insert into public.faculties (university_id, name, slug, has_catalogue, sort_order)
select uni.id, seed.name, seed.slug, seed.slug in ('mechatronics', 'renewable'), seed.ord
from seed cross join uni
on conflict (slug) do nothing;

-- الأربع فرق لكل قسم عنده كتالوج، بما فيها الفرقة الرابعة: بندخلها فاضية
-- بدل ما نسيبها مش موجودة. الفرقة من غير مواد حقيقة، مش صف بيتشال من الشاشة.
insert into public.academic_years (faculty_id, name, ordinal)
select f.id,
       (array['الفرقة الأولى', 'الفرقة الثانية', 'الفرقة الثالثة', 'الفرقة الرابعة'])[ord],
       ord
from public.faculties f
cross join generate_series(1, 4) as ord
where f.has_catalogue
on conflict (faculty_id, ordinal) do nothing;

insert into public.semesters (year_id, name, ordinal)
select y.id, v.name, v.ord
from (values ('الترم الأول', 1), ('الترم الثاني', 2)) as v(name, ord)
join public.academic_years y on true
on conflict (year_id, ordinal) do nothing;

-- 9) استيراد المواد من الكتالوج ─────────────────────────────────────────────
-- التطبيق بينادي الدالة دي مرة واحدة بعد ما الملف يتشغّل: بتبعت المواد
-- كـ jsonb على شكل [{faculty_slug, year_ordinal, semester_ordinal, subject}].
-- التكرار آمن: نفس الاسم في نفس الترم مايتكررش.
create or replace function public.academic_import_subjects(payload jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  added int := 0;
  target uuid;
begin
  if not public.is_admin() then
    raise exception 'الإدارة بس اللي تقدر تستورد المواد';
  end if;

  for item in select * from jsonb_array_elements(payload) loop
    select s.id into target
    from public.faculties f
    join public.academic_years y on y.faculty_id = f.id and y.ordinal = (item ->> 'year_ordinal')::int
    join public.semesters s      on s.year_id = y.id       and s.ordinal = (item ->> 'semester_ordinal')::int
    where f.slug = item ->> 'faculty_slug'
    limit 1;

    if target is null then
      continue;
    end if;

    insert into public.subjects (semester_id, name)
    values (target, item ->> 'subject')
    on conflict (semester_id, name) do nothing;

    if found then
      added := added + 1;
    end if;
  end loop;

  return added;
end $$;

revoke all on function public.academic_import_subjects(jsonb) from anon;
grant execute on function public.academic_import_subjects(jsonb) to authenticated;
