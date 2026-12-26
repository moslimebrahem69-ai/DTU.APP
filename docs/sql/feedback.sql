-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · الفيدباك  |  feedback.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- كل جملة محمية (if not exists / or replace / drop policy if exists)،
-- فلو شغّلته تاني مش هيبوظ حاجة.
--
-- اللي بيعمله:
--   1. جدول app_feedback: كل فيدباك بتقييم من 1 لـ5 ورسالة، واختياري الاسم
--      ووسيلة تواصل، والصفحة اللي كان عليها وقت الإرسال.
--   2. سياسة إدخال للزائر العادي (anon) وللطالب المسجّل: يكتب بس، ما يقراش.
--      يعني أي حد يفتح /about ويبعت فيدباك، من غير تسجيل دخول.
--   3. القراءة والتعديل (علامة «اتظبط») للأدمن بس — جلسة حقيقية مش مجهولة،
--      زي باقي جداول الأدمن في المشروع.
--   4. حد أقصى 10 رسائل في الساعة من نفس الجهاز، عشان محدش يغرق الجدول.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) الجدول ─────────────────────────────────────────────────────────────────
create table if not exists public.app_feedback (
  id         uuid primary key default gen_random_uuid(),
  rating     smallint not null check (rating between 1 and 5),
  message    text not null check (char_length(btrim(message)) between 1 and 2000),
  name       text check (char_length(btrim(name)) <= 80),
  contact    text check (char_length(btrim(contact)) <= 120),
  page       text check (char_length(page) <= 120),
  device_id  text check (char_length(device_id) <= 64),
  resolved   boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists app_feedback_created_idx
  on public.app_feedback (created_at desc);

create index if not exists app_feedback_device_idx
  on public.app_feedback (device_id, created_at desc);

alter table public.app_feedback enable row level security;

-- 2) حد الإرسال لكل جهاز ────────────────────────────────────────────────────
-- السياسة نفسها ما تقدرش تعدّ في نفس الجدول (ده بيلف في RLS). فبنعدّ في دالة
-- security definer مقفولة: بترجع true/false بس، مش أرقام، فمحدش يقدر يستعلم
-- بها عن غيره.
create or replace function public.feedback_within_limit(p_device text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select case
           when p_device is null or p_device = '' then true
           else (
             select count(*) < 10
               from public.app_feedback
              where device_id = p_device
                and created_at > now() - interval '1 hour'
           )
         end;
$$;

revoke all on function public.feedback_within_limit(text) from public;
grant execute on function public.feedback_within_limit(text) to anon, authenticated;

-- 3) الإدخال: مفتوح للكل، كتابة بس ─────────────────────────────────────────
drop policy if exists app_feedback_insert on public.app_feedback;
create policy app_feedback_insert on public.app_feedback
  for insert to anon, authenticated
  with check (
    rating between 1 and 5
    and char_length(btrim(message)) between 1 and 2000
    and public.feedback_within_limit(device_id)
  );

-- 4) القراءة والتعديل: الأدمن بس ────────────────────────────────────────────
-- نفس شكل drive-watch.sql: الجلسات المجهولة (اللي Anonymous sign-ins بيعملها)
-- مش أدمن، فلازم تتستثنى صراحةً.
drop policy if exists app_feedback_admin_read on public.app_feedback;
create policy app_feedback_admin_read on public.app_feedback
  for select to authenticated
  using (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

drop policy if exists app_feedback_admin_update on public.app_feedback;
create policy app_feedback_admin_update on public.app_feedback
  for update to authenticated
  using (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false)
  with check (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

-- ملاحظة: مفيش سياسة delete، فمحدش يمسح فيدباك من التطبيق. لو احتجت تمسح،
-- امسح من Table Editor في Supabase نفسه.
