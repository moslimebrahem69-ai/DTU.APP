-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · إشعارات الويب (Web Push)  |  push.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- كل جملة محمية (if not exists / or replace)، فلو شغّلته تاني مش هيبوظ حاجة.
--
-- اللي بيعمله:
--   1. بيضيف عمود القسم على push_subscriptions (عشان الفلترة بالفرقة والقسم).
--   2. بيعمل جدول push_outbox: كل إشعار بيتسجل هنا الأول، والتريجر بيبعت
--      طلب للدالة /api/send-push ومعاه id الصف وسر الصف.
--   3. دوال: حفظ الاشتراك (v2)، حذف اشتراك، سحب صف للإرسال، تسجيل النتيجة،
--      تنضيف الاشتراكات الميتة، وإعادة إرسال.
--   4. تريجرات: أي تدريب جديد، أو تدريب رجع نشط، أو إعلان جديد → إشعار.
--
-- ملاحظة أمنية: المفتاح الخاص لـ VAPID مش هنا. مكانه متغيرات Vercel
-- (VAPID_PRIVATE_KEY). الجدول ده فيه سر لكل صف، وهو اللي بيمنع أي حد
-- يعمل POST للدالة ويبعت إشعارات للناس.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pg_net;

-- 1) أعمدة ناقصة على جدول الاشتراكات ─────────────────────────────────────────
alter table public.push_subscriptions add column if not exists department text;
alter table public.push_subscriptions add column if not exists updated_at timestamptz not null default now();

-- 2) صندوق الإشعارات الصادرة ─────────────────────────────────────────────────
create table if not exists public.push_outbox (
  id            uuid primary key default gen_random_uuid(),
  -- سر لكل صف: الدالة مش بتبعت غير لما يوصله مع الـ id
  secret        text not null default replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  type          text not null default 'announcement',
  title         text not null,
  body          text,
  url           text,
  -- فلتر الإرسال: null أو 'all' = للكل
  academic_year text,
  department    text,
  created_at    timestamptz not null default now(),
  claimed_at    timestamptz,
  sent_at       timestamptz,
  result        jsonb
);

create index if not exists push_outbox_created_idx on public.push_outbox (created_at desc);

alter table public.push_outbox enable row level security;

-- الأدمن بس هو اللي بيدخل صفوف (من لوحة الأدمن)، وبالشكل اللي عايزه
drop policy if exists push_outbox_admin_insert on public.push_outbox;
create policy push_outbox_admin_insert on public.push_outbox
  for insert to authenticated with check (true);

drop policy if exists push_outbox_admin_read on public.push_outbox;
create policy push_outbox_admin_read on public.push_outbox
  for select to authenticated using (true);

-- 3) حفظ الاشتراك (نسخة 2: بتحفظ القسم كمان) ─────────────────────────────────
create or replace function public.save_push_subscription_v2(
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_academic_year text default null,
  p_department text default null,
  p_user_agent text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.push_subscriptions (endpoint, p256dh, auth, academic_year, department, user_agent, updated_at)
  values (p_endpoint, p_p256dh, p_auth, nullif(p_academic_year, ''), nullif(p_department, ''), p_user_agent, now())
  on conflict (endpoint) do update
    set p256dh        = excluded.p256dh,
        auth          = excluded.auth,
        -- الـ service worker بيعيد التسجيل من غير ما يعرف الفرقة، فبنحتفظ بالقديمة
        academic_year = coalesce(excluded.academic_year, push_subscriptions.academic_year),
        department    = coalesce(excluded.department, push_subscriptions.department),
        user_agent    = excluded.user_agent,
        updated_at    = now();
end;
$$;

revoke all on function public.save_push_subscription_v2(text, text, text, text, text, text) from public;
grant execute on function public.save_push_subscription_v2(text, text, text, text, text, text) to anon, authenticated;

-- 4) حذف اشتراك (لما الطالب يقفل الإشعارات من الإعدادات) ─────────────────────
create or replace function public.delete_push_subscription(p_endpoint text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$$;

revoke all on function public.delete_push_subscription(text) from public;
grant execute on function public.delete_push_subscription(text) to anon, authenticated;

-- 5) سحب صف للإرسال ──────────────────────────────────────────────────────────
-- بيمسك الصف مرة واحدة بس (claimed_at) ويرجّع الإشعار + الاشتراكات المطابقة.
-- اللي معاه id وسر الصف هو بس اللي بياخد حاجة.
create or replace function public.push_claim(p_id uuid, p_secret text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.push_outbox;
  t jsonb;
begin
  update public.push_outbox
     set claimed_at = now()
   where id = p_id
     and secret = p_secret
     and claimed_at is null
  returning * into r;

  if r.id is null then
    return null;
  end if;

  select coalesce(
           jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)),
           '[]'::jsonb
         )
    into t
    from public.push_subscriptions s
   where (
           r.academic_year is null or r.academic_year in ('', 'all')
           or s.academic_year is null or s.academic_year in ('', 'all')
           or s.academic_year = r.academic_year
         )
     and (
           r.department is null or r.department in ('', 'all')
           or s.department is null or s.department in ('', 'all')
           or s.department = r.department
         );

  return jsonb_build_object(
    'id', r.id,
    'type', r.type,
    'title', r.title,
    'body', r.body,
    'url', r.url,
    'targets', t
  );
end;
$$;

revoke all on function public.push_claim(uuid, text) from public;
grant execute on function public.push_claim(uuid, text) to anon, authenticated;

-- 6) تسجيل نتيجة الإرسال ─────────────────────────────────────────────────────
create or replace function public.push_finish(p_id uuid, p_secret text, p_result jsonb)
returns void
language sql
security definer
set search_path = public
as $$
  update public.push_outbox
     set sent_at = now(),
         result = p_result
   where id = p_id
     and secret = p_secret;
$$;

revoke all on function public.push_finish(uuid, text, jsonb) from public;
grant execute on function public.push_finish(uuid, text, jsonb) to anon, authenticated;

-- 7) تنضيف الاشتراكات الميتة (404/410 من خدمة البوش) ──────────────────────────
create or replace function public.push_prune(p_id uuid, p_secret text, p_endpoints text[])
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  allowed boolean;
  removed integer;
begin
  select exists(
    select 1 from public.push_outbox where id = p_id and secret = p_secret
  ) into allowed;

  if not allowed then
    return 0;
  end if;

  delete from public.push_subscriptions where endpoint = any(p_endpoints);
  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.push_prune(uuid, text, text[]) from public;
grant execute on function public.push_prune(uuid, text, text[]) to anon, authenticated;

-- 8) الإرسال نفسه: أي صف جديد في push_outbox بينادي /api/send-push ────────────
create or replace function public.push_dispatch()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform net.http_post(
    url := 'https://dtu-app.vercel.app/api/send-push',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('outbox_id', new.id, 'secret', new.secret),
    timeout_milliseconds := 30000
  );
  return new;
exception when others then
  -- إشعار بايظ عمره ما يمنع نشر تدريب أو إعلان
  return new;
end;
$$;

drop trigger if exists push_outbox_dispatch on public.push_outbox;
create trigger push_outbox_dispatch
  after insert on public.push_outbox
  for each row execute function public.push_dispatch();

-- 9) تدريب جديد → إشعار ─────────────────────────────────────────────────────
create or replace function public.push_from_training()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.is_active, true) is false then
    return new;
  end if;

  insert into public.push_outbox (type, title, body, url, academic_year, department)
  values (
    'training',
    'تدريب جديد: ' || new.title,
    left(coalesce(new.description, 'افتح المنصة تشوف التفاصيل.'), 180),
    '/trainings',
    new.academic_year,
    new.department
  );

  return new;
exception when others then
  return new;
end;
$$;

drop trigger if exists trainings_push_insert on public.trainings;
create trigger trainings_push_insert
  after insert on public.trainings
  for each row execute function public.push_from_training();

drop trigger if exists trainings_push_activate on public.trainings;
create trigger trainings_push_activate
  after update on public.trainings
  for each row
  when (old.is_active is distinct from new.is_active and new.is_active is true)
  execute function public.push_from_training();

-- 10) إعلان جديد → إشعار ────────────────────────────────────────────────────
create or replace function public.push_from_announcement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.is_active, true) is false then
    return new;
  end if;

  insert into public.push_outbox (type, title, body, url)
  values (
    'announcement',
    'إعلان: ' || new.title,
    left(coalesce(new.message, 'في إعلان جديد على المنصة.'), 180),
    coalesce(new.action_url, '/updates')
  );

  return new;
exception when others then
  return new;
end;
$$;

drop trigger if exists announcements_push_insert on public.announcements;
create trigger announcements_push_insert
  after insert on public.announcements
  for each row execute function public.push_from_announcement();

-- 11) إعادة إرسال (لو الدالة كانت واقعة وقت الصف) — من لوحة الأدمن ───────────
create or replace function public.push_retry(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.push_outbox;
begin
  select * into r from public.push_outbox where id = p_id;
  if r.id is null then
    return false;
  end if;

  update public.push_outbox set claimed_at = null where id = p_id;

  perform net.http_post(
    url := 'https://dtu-app.vercel.app/api/send-push',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('outbox_id', r.id, 'secret', r.secret),
    timeout_milliseconds := 30000
  );

  return true;
end;
$$;

revoke all on function public.push_retry(uuid) from public;
grant execute on function public.push_retry(uuid) to authenticated;
