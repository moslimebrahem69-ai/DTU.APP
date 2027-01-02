-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · مراقب الماتريال  |  drive-watch.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- كل جملة محمية (if not exists / or replace)، فلو شغّلته تاني مش هيبوظ حاجة.
--
-- اللي بيعمله:
--   1. جدول drive_watch: الفولدرات اللي بنراقبها، وحالتها الصحية.
--   2. جدول drive_seen_files: كل ملف اتشاف مرة، بمفتاح على معرّف الملف نفسه،
--      عشان إعادة التسمية أو النقل ما يبقوش «جديد».
--   3. دوال: سحب دفعة فولدرات بالدور، وتطبيق نتيجة الفحص (وكتابة الإشعار).
--   4. جدولة pg_cron كل 5 دقايق تنادي /api/scan-drive.
--   5. بذر قائمة الفولدرات الموجودة في التطبيق.
--   6. سرّ الفحص: الجدولة هي اللي بتبعته، والدالة بترفض أي نداء من غيره.
--
-- الإشعار نفسه بيتبعت من نفس الصندوق push_outbox اللي push.sql عمله،
-- فمفيش مسار إرسال تاني.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- 0) سرّ الفحص ─────────────────────────────────────────────────────────────
-- صف واحد في جدول مقفول، مفيش عليه أي policy، فمحدش يقراه من
-- بره. الجدولة هي اللي بتبعته مع الطلب، والدالة بتقارنه قبل ما تكتب أي حاجة.
-- من غيره أي حد معاه المفتاح العام (وهو في كود التطبيق) كان يقدر ينادي
-- drive_watch_apply ويكتب إشعارات على حسابه.
create table if not exists public.drive_watch_secret (
  id         boolean primary key default true check (id),
  token      text not null default replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now()
);

insert into public.drive_watch_secret (id) values (true) on conflict (id) do nothing;

alter table public.drive_watch_secret enable row level security;
revoke all on public.drive_watch_secret from anon, authenticated;

-- 1) الفولدرات المراقَبة ─────────────────────────────────────────────────────
create table if not exists public.drive_watch (
  folder_id            text primary key,
  label                text,
  course               text,
  active               boolean not null default true,
  -- أول فحص بيسجّل الموجود كله من غير إشعار
  baseline_done        boolean not null default false,
  last_scan_at         timestamptz,
  last_ok_at           timestamptz,
  last_error           text,
  consecutive_failures integer not null default 0,
  created_at           timestamptz not null default now()
);

create index if not exists drive_watch_rotation_idx
  on public.drive_watch (active, last_scan_at nulls first);

alter table public.drive_watch enable row level security;

-- الأدمن بس: جلسة الطالب بقت authenticated كمان بعد ما Anonymous sign-ins
-- اتفتحت، فالسياسة لازم تستثني الجلسات المجهولة صراحةً.
drop policy if exists drive_watch_admin_read on public.drive_watch;
create policy drive_watch_admin_read on public.drive_watch
  for select to authenticated
  using (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

drop policy if exists drive_watch_admin_write on public.drive_watch;
create policy drive_watch_admin_write on public.drive_watch
  for update to authenticated
  using (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false)
  with check (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

drop policy if exists drive_watch_admin_insert on public.drive_watch;
create policy drive_watch_admin_insert on public.drive_watch
  for insert to authenticated
  with check (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

-- 2) الملفات اللي اتشافت ────────────────────────────────────────────────────
create table if not exists public.drive_seen_files (
  file_id       text primary key,
  folder_id     text,
  name          text,
  first_seen_at timestamptz not null default now()
);

alter table public.drive_seen_files enable row level security;

drop policy if exists drive_seen_admin_read on public.drive_seen_files;
create policy drive_seen_admin_read on public.drive_seen_files
  for select to authenticated
  using (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

-- 3) سحب دفعة فولدرات بالدور ────────────────────────────────────────────────
create or replace function public.drive_watch_claim(p_limit integer default 12)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(
           jsonb_agg(jsonb_build_object('folder_id', folder_id, 'label', label, 'course', course)),
           '[]'::jsonb
         )
    from (
      select folder_id, label, course
        from public.drive_watch
       where active
       order by last_scan_at asc nulls first
       limit greatest(1, least(coalesce(p_limit, 12), 40))
    ) picked;
$$;

-- مش متاح للـanon: الجدولة (owner) بس هي اللي بتناديها، والدفعة بتروح
-- في جسم الطلب للدالة، فمفيش حد من بره يقدر يقرا ولا يزوّر الدفعة.
revoke all on function public.drive_watch_claim(integer) from public;
revoke all on function public.drive_watch_claim(integer) from anon, authenticated;

-- 4) تطبيق نتيجة فحص فولدر ──────────────────────────────────────────────────
-- p_ok = false  → عدّاد فشل بيزيد، مفيش إشعار.
-- أول فحص ناجح  → بذر بدون إشعار.
-- بعد كده      → كل معرّف ملف جديد بيدخل push_outbox مرة واحدة.
-- دفعة كبيرة (>8) → إشعار واحد مجمّع بدل ثمانية.
create or replace function public.drive_watch_apply(
  p_token text,
  p_folder_id text,
  p_ok boolean,
  p_error text,
  p_files jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  w public.drive_watch;
  f jsonb;
  v_rows integer;
  v_new integer := 0;
  v_total integer := 0;
  v_names text[] := '{}';
  v_ids text[] := '{}';
  v_course text;
begin
  if p_token is null or p_token = ''
     or p_token is distinct from (select token from public.drive_watch_secret where id) then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;

  select * into w from public.drive_watch where folder_id = p_folder_id;
  if w.folder_id is null then
    return jsonb_build_object('ok', false, 'error', 'unknown_folder');
  end if;

  update public.drive_watch set last_scan_at = now() where folder_id = p_folder_id;

  if not p_ok then
    update public.drive_watch
       set consecutive_failures = consecutive_failures + 1,
           last_error = left(coalesce(p_error, 'scan_failed'), 300)
     where folder_id = p_folder_id;
    return jsonb_build_object('ok', true, 'quiet', true, 'reason', 'scan_failed');
  end if;

  select count(*) into v_total from jsonb_array_elements(coalesce(p_files, '[]'::jsonb));

  if not w.baseline_done then
    /* أول فحص رجع صفر ملفات: مش بنعتبره بذر. لو الفولدر فاضي فعلاً، أول
       ملفات تنزل فيه تبقى جديدة فعلاً؛ ولو Google غيّرت شكل الصفحة، البذر
       بيفضل مفتوح لحد ما القراءة ترجع تشتغل — فالمراقب ما بيفجّرش إشعارات
       لما يتصلّح، بيسجّل اللي موجود ويسكت. */
    if v_total = 0 then
      update public.drive_watch
         set last_error = left(coalesce(p_error, 'empty_list'), 300)
       where folder_id = p_folder_id;
      return jsonb_build_object('ok', true, 'baseline', false, 'quiet', true, 'reason', 'empty_first_scan');
    end if;

    insert into public.drive_seen_files (file_id, folder_id, name)
    select e->>'id', p_folder_id, e->>'name'
      from jsonb_array_elements(coalesce(p_files, '[]'::jsonb)) e
     where coalesce(e->>'id', '') <> ''
    on conflict (file_id) do nothing;

    update public.drive_watch
       set baseline_done = true,
           last_ok_at = now(),
           consecutive_failures = 0,
           last_error = left(p_error, 300)
     where folder_id = p_folder_id;

    return jsonb_build_object('ok', true, 'baseline', true, 'files', v_total, 'notified', 0);
  end if;

  for f in select * from jsonb_array_elements(coalesce(p_files, '[]'::jsonb)) loop
    if coalesce(f->>'id', '') = '' then
      continue;
    end if;

    insert into public.drive_seen_files (file_id, folder_id, name)
    values (f->>'id', p_folder_id, f->>'name')
    on conflict (file_id) do nothing;

    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      v_new := v_new + 1;
      v_ids := v_ids || (f->>'id');
      v_names := v_names || (f->>'name');
    end if;
  end loop;

  update public.drive_watch
     set last_ok_at = now(),
         consecutive_failures = 0,
         last_error = left(p_error, 300)
   where folder_id = p_folder_id;

  if v_new = 0 then
    return jsonb_build_object('ok', true, 'new', 0, 'notified', 0);
  end if;

  v_course := coalesce(nullif(w.course, ''), nullif(w.label, ''), 'المادة');

  if v_new > 8 then
    insert into public.push_outbox (type, title, body, url, academic_year, department)
    values (
      'material',
      'ماتريال جديد في ' || v_course,
      translate(v_new::text, '0123456789', '٠١٢٣٤٥٦٧٨٩') || ' ملفات جديدة نزلت في ' || v_course,
      'https://drive.google.com/drive/folders/' || p_folder_id,
      'all',
      'all'
    );
    return jsonb_build_object('ok', true, 'new', v_new, 'notified', 1, 'summary', true);
  end if;

  for i in 1..v_new loop
    insert into public.push_outbox (type, title, body, url, academic_year, department)
    values (
      'material',
      'ماتريال جديد: ' || v_names[i],
      v_course || case when coalesce(w.label, '') <> '' then ' · ' || w.label else '' end,
      'https://drive.google.com/file/d/' || v_ids[i] || '/view',
      'all',
      'all'
    );
  end loop;

  return jsonb_build_object('ok', true, 'new', v_new, 'notified', v_new);
end;
$$;

revoke all on function public.drive_watch_apply(text, text, boolean, text, jsonb) from public;
grant execute on function public.drive_watch_apply(text, text, boolean, text, jsonb) to anon, authenticated;

-- 5) الجدولة: كل 5 دقايق ────────────────────────────────────────────────────
do $$
begin
  perform cron.unschedule('drive-watch-scan');
exception when others then
  null;
end $$;

-- الدفعة بتتسحب هنا (كل دقيقة 25 فولدر بالدور — الدورة الكاملة 188 فولدر
-- في حوالي 8 دقايق) والسر بيتبعت معاها،
-- فالدالة على Vercel مش محتاجة تقرا الجدول ولا تعرف السر من أي مكان تاني.
select cron.schedule(
  'drive-watch-scan',
  '* * * * *',
  $cron$
  select net.http_post(
    url := 'https://dtu-app.vercel.app/api/scan-drive',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := (
      select jsonb_build_object(
               'token', s.token,
               'folders', public.drive_watch_claim(25)
             )
        from public.drive_watch_secret s
       where s.id
    ),
    timeout_milliseconds := 60000
  );
  $cron$
);

-- 6) الفولدرات الموجودة في التطبيق ──────────────────────────────────────────
-- البذر مش مكتوب بإيد: بيتولّد من كتالوج التطبيق نفسه (src/data/collegeData.ts)
-- بـ npm run seed:drive-watch بعد أي إضافة مواد جديدة، والسكربت بيستبدل اللي
-- بين العلامتين بس. أول فحص لكل فولدر بيسجّل اللي فيه من غير إشعار، فالبذر آمن.
-- لو حبيت توقف فولدر: update public.drive_watch set active = false where folder_id = '…';

-- SEED:START
-- متولّد · 188 فولدر · من src/data/collegeData.ts
insert into public.drive_watch (folder_id, label, course) values
  ('1noCag9prqYdrH_G88y4qzqhL8hC2S3vS', 'محاضرات', 'تطبيقات العلوم والرياضة'),
  ('1mFXLPQkBpNK7sTsI49jUEBGZ9m3wMpOR', 'سكاشن', 'تطبيقات العلوم والرياضة'),
  ('16OjGx-RMd6_gTWLLmBDP1n6TWXzaFb5l', 'امتحانات سابقة', 'تطبيقات العلوم والرياضة'),
  ('1JW3SldG1_fP9OIyRLl9nurBTy8kQMfd-', 'محاضرات', 'الرياضيات'),
  ('1jlN8gDPDsGQubPCGvNQMRjDZHISTmI6o', 'سكاشن', 'الرياضيات'),
  ('1xTWn5HFdiEdCMyprpVToK48ZRsR2TAYl', 'امتحانات سابقة', 'الرياضيات'),
  ('1GGR-0iXjA4j49Qz4ku04XP3Jr38Wp42d', 'محاضرات', 'السفتي'),
  ('1QGcWckmn72b-E1UUSb11Gn2MTTFNhEeb', 'سكاشن', 'السفتي'),
  ('1_cbhEehuCbB13EwEOAlaYst68b9LDFT6', 'محاضرات', 'الفيزياء'),
  ('1eLtUCAOJnXBV1lPEB_p6opTKe49A-kTb', 'امتحانات سابقة', 'الفيزياء'),
  ('1k5GCZh8Y6WIr7MBw-Qy8UaOGJ-2WC6aU', 'محاضرات', 'انجليزي 1'),
  ('1oLCb3OCqJcgIUbP-nexAxu4HOBGGI4Pl', 'سكاشن', 'انجليزي 1'),
  ('1ku-8KomkF_tlzsY6u3s-8ump8f2XRm8A', 'امتحانات سابقة', 'انجليزي 1'),
  ('1PfAt5nFmKpEs3acXmvaSLaYBb-JnimEZ', 'محاضرات', 'مهارات التواصل'),
  ('1RZk5kOu8wGfd-YkQ2b0pr7_kp6u_b9Rh', 'سكاشن', 'مهارات التواصل'),
  ('1x8FXsl0EjzSq6ge9oez8V7XcUIouBcH9', 'ملخصات', 'مهارات التواصل'),
  ('1KEGNTcihDp9k7hzAPZ6fLHeSxteTqTPJ', 'امتحانات سابقة', 'مهارات التواصل'),
  ('1Hg7v7gzdja6ieLvwOIFQv_JCHIS8gSF_', 'محاضرات', 'الحركية بالحاسب'),
  ('1jPQ_KFJYUhN24PIrtVzwLxYjeZ0lcTAB', 'سكاشن', 'الحركية بالحاسب'),
  ('1sSoc2s3ZHPlYpJAzMsyxaKDh4ScMZ4ev', 'امتحانات سابقة', 'الحركية بالحاسب'),
  ('1rBLHzcwTTLYEWWLXXUQpWfUtfjUpA2Ah', 'محاضرات', 'انجليزي 2'),
  ('1Ko9CWtRezoQ7wXwgCd0sIRFEWpwBCOms', 'سكاشن', 'انجليزي 2'),
  ('1zV08TF_N3bPPJGdzPf9LhwC9jw02KhXk', 'امتحانات سابقة', 'انجليزي 2'),
  ('1mllTDHif7_VwBpI-S1l9xwNkjfPWSv_j', 'محاضرات', 'تكنولوجيا الحاسب'),
  ('1jMrCpgPXXI9wY3GFvDNhLy0MmEWiydy1', 'سكاشن', 'تكنولوجيا الحاسب'),
  ('1eBN00zktUi-uN2It2iFke2wsnYl2JgbX', 'شيتات', 'تكنولوجيا الحاسب'),
  ('1HftGgdLL7xlWPA2E_JFo40JxuL8d6SCM', 'امتحانات سابقة', 'تكنولوجيا الحاسب'),
  ('15c8tnDb_ulNz0aNv6XFD09Tctsm0dhhz', 'محاضرات', 'دراسات بيئية'),
  ('1t0eJt-p9U7R-xQ-KlDeeDTXtRntCYbd_', 'ملخصات', 'دراسات بيئية'),
  ('1atMUOsiNMCnJXYrci9JwLUwnJv6uQS-H', 'محاضرات', 'دوائر كهربائية'),
  ('1sxZQra4o1VEU9yzgKn7OP4SwzUEVksLH', 'سكاشن', 'دوائر كهربائية'),
  ('1Tns1j9YK1iu0SG9APaP_m1tpa1LwoCid', 'شيتات', 'دوائر كهربائية'),
  ('1y44hE0aOnOsOZSbMtRoDqy2ELAQslVmY', 'امتحانات سابقة', 'دوائر كهربائية'),
  ('1rU1lNC9E6bAETA8dguZr4K3D5Ztmsu93', 'محاضرات', 'مبادئ ورش الميكاترونيكس'),
  ('1vEb_Fo2xk4xuKq9mfXaK_qqX9KoeEvti', 'سكاشن', 'مبادئ ورش الميكاترونيكس'),
  ('1ug8H-sFlG35YALl9iQh8uTXvrBM2eNJB', 'شيتات', 'مبادئ ورش الميكاترونيكس'),
  ('1rhB-NYrVClyDKDEtdqYdCVg7UCc-OLWb', 'امتحانات سابقة', 'مبادئ ورش الميكاترونيكس'),
  ('1dNBeHjdNfn5pJvNmd3ouIY227l_aw_RR', 'محاضرات', 'التصميم الهندسي'),
  ('1P9LCFATMgbFMnGnn69SBnDX48BVJ8Zyx', 'شيتات', 'التصميم الهندسي'),
  ('1ARVro3OSQmEE3wQyZ8WxKAEWd0tIycmj', 'مراجعات', 'التصميم الهندسي'),
  ('182A-lD4I9qvor44QFKNihLkKNxPudGSX', 'محاضرات', 'رياضيات 1'),
  ('1W8hBjmCRQgR0ubKo1zPyOmETcciSPA3l', 'سكاشن', 'رياضيات 1'),
  ('1lspwgzlf8RvOfOOr-7qSDFtfKFsne7s6', 'شيتات', 'رياضيات 1'),
  ('1wqlpi92wDKFqHiv4yDKC5zSIZ07tn3pe', 'تقارير', 'رياضيات 1'),
  ('1dKIjPTUCzCYAJckcB4J63eYbQzqyyC_Y', 'مراجعات', 'رياضيات 1'),
  ('1HEa_X-RiAIqmAO748HW6wE0koSvNc3hC', 'امتحانات سابقة', 'رياضيات 1'),
  ('1H4w5mXx1X3TbaF8kfrBGvAV3_ecwrQ_Y', 'سكاشن', 'انجليزي 1'),
  ('1B53D146kCjW3pEmucli8CVvnchzbQWGV', 'شيتات', 'انجليزي 1'),
  ('1HVbxrga53_BAlq-Vym9YDx3TETY65oI9', 'مراجعات', 'انجليزي 1'),
  ('1W7tLJFVS2Q18lXzdC4dG_jlfI0a-PjVx', 'امتحانات سابقة', 'انجليزي 1'),
  ('1geXGjLO5SHSKl6Q5BbiIMsARKUcnvVdf', 'محاضرات', 'طاقة متجددة'),
  ('1YwTJJmPvwrE_83iDBqaZwbBtZWOSqc25', 'سكاشن', 'طاقة متجددة'),
  ('1VWz4Tp09gQtVmrDbsN2aGuSxkmGUvOgg', 'شيتات', 'طاقة متجددة'),
  ('1LjgHg2jU-uL26uxkk6_BS5d57PksR2Bd', 'تجارب', 'طاقة متجددة'),
  ('1trBqbPJrR0HxQ_USPjhlUcoHjn9cHfJZ', 'امتحانات سابقة', 'طاقة متجددة'),
  ('1Mp1xZWMo4w2wbcos6mUcTyB6TFJj9gZN', 'محاضرات', 'ماتلاب'),
  ('18hrluETPEY-sXXskUeyY7yCE3EuYFB9K', 'شيتات', 'ماتلاب'),
  ('19XePPf_x-gix0irxJ_Uz4b92w3EJUA0a', 'امتحانات سابقة', 'ماتلاب'),
  ('1p3b8IG5R65i358FSdaOdb-L8dFiRfDGH', 'محاضرات', 'مبادئ كهربائية'),
  ('1ZQA4l6y-gy1EqGYCchF-vxmS-gLGgivN', 'سكاشن', 'مبادئ كهربائية'),
  ('14w-lVAzn4tLP2Cjk1XsyUgixn5fk-NsB', 'تجارب', 'مبادئ كهربائية'),
  ('1GWniwyOll4P7ZqlA1Uaxd9pMxBX883Mg', 'امتحانات سابقة', 'مبادئ كهربائية'),
  ('1EPp_pnTfcArNplyimX1_FNDmiyqMOIkh', 'محاضرات', 'الكترونات رقمية'),
  ('19_muEH4_QkavHwlY9xpHf-n2zcUxyVgI', 'سكاشن', 'الكترونات رقمية'),
  ('1vFLcRWRXHNz0YKBIEQY80x1lm5oUurwg', 'شيتات', 'الكترونات رقمية'),
  ('123-XYOhT-dqBHPq59dUsf_btOSI-D6eT', 'شيتات بالحل', 'الكترونات رقمية'),
  ('1t3O7IjlvTQqdREb8dGF7bT0EFjOzB-o4', 'تجارب', 'الكترونات رقمية'),
  ('1Np2vE4rVHznOkCJ2pm2XH4Axbbj45rGd', 'امتحانات سابقة', 'الكترونات رقمية'),
  ('1cHFOSna-rRrJuIqNBZtOa_S-CwmDsLdn', 'شباتر', 'السفتي'),
  ('1_7DGNCRmlySbHDlFQWczSV6NKo4oWWf-', 'ملخصات', 'السفتي'),
  ('1qYAhHQxAVrAxQ2lSVS29hlQWxxZsVLYq', 'سكاشن', 'انجليزي 2'),
  ('1w47gDkHojEbNBzl59AU20QOOOk-cxHEh', 'شيتات', 'انجليزي 2'),
  ('1Ah0ogND3Ppm3zNP39hqwkUyUZK9th1nx', 'شيتات بالحل', 'انجليزي 2'),
  ('1JOkfupApAF7Jl1TS1vc2xZQXxzji_TN7', 'مراجعات', 'انجليزي 2'),
  ('1ENq9I7B6O11TGR6VzsLKMWp1npceRnM0', 'اختبارات', 'انجليزي 2'),
  ('1M14uh1-cgFfImRAzUzvse7Gip6f3Z8dy', 'محاضرات', 'حقوق الانسان'),
  ('1mzD4oHsWmxLYLA_XNWX4QnWmnqdWJF6H', 'تقارير', 'حقوق الانسان'),
  ('16nZi5aU51xnyibf2FAcp606XZH4Utuqm', 'امتحانات سابقة', 'حقوق الانسان'),
  ('1KxE42bjj4cj_eUrPAtDTVuzIB4J6ddIb', 'محاضرات', 'رياضيات 2'),
  ('1so0KzQZs_IcLWHLem6TFfvj_WG27zzV3', 'سكاشن', 'رياضيات 2'),
  ('1jQikxwIvY2qlpC1ns8MLcrMpZfy-ujYt', 'شيتات', 'رياضيات 2'),
  ('17HrPB64CA8MUeJgUK824Cjebccxqi5LP', 'تقارير', 'رياضيات 2'),
  ('1fDtxQ7GWh_ajva9s4A5uHjqN4PURe3mG', 'مراجعات', 'رياضيات 2'),
  ('1DjMQrz8j5SbuQtzzf8JqLD1Yj91hdfs9', 'امتحانات سابقة', 'رياضيات 2'),
  ('1H823LSkWEYZhOVvUHLZYZr7ZQI44j4zV', 'محاضرات', 'ميكانيكا'),
  ('1pN8o64SZtcDAen_wk65hdeIgZSCWhSFw', 'سكاشن', 'ميكانيكا'),
  ('1j79KP_TpDMU6mYEXSFDcPsHNF1oJLkLc', 'شيتات', 'ميكانيكا'),
  ('1LkDv4QRSjBWqcpZd-3LaRnpTrJJUvRV5', 'امتحانات سابقة', 'ميكانيكا'),
  ('1Pn-O8m7WCW_EKi5z4VJBIDbqsEZqoCt6', 'محاضرات', 'ورش عمل'),
  ('1h8uhYL1QhkfR2tp4a0OY_05L1A1wwqio', 'سكاشن', 'ورش عمل'),
  ('1QFa000h9PJAz7LUCRUyzFEtN8hYnOpuj', 'شيتات', 'ورش عمل'),
  ('1c6Uv3TJ87yDcxEK4ZRJvC7BWEcyk0zq3', 'شيتات بالحل', 'ورش عمل'),
  ('15moZjjgGnNRT56UwK1-tJ72aUhSufm5O', 'تقارير', 'ورش عمل'),
  ('1DDmVfNN7o98ZUJZF8g5JWfJPsrfH_dqM', 'كتاب الورش', 'ورش عمل'),
  ('107rfFSxR4P8fiOuzTYhgDZ8k0r0L7LI_', 'امتحانات سابقة', 'ورش عمل'),
  ('1v6ffHnklflywdh_kVPwuqVoSPKWZF1co', 'محاضرات', 'تطبيقات النيوماتيك والهيدروليك'),
  ('108amHEh3Sj94haacjh-2nuvAdTr7SVuE', 'شيتات & حل الشيتات', 'تطبيقات النيوماتيك والهيدروليك'),
  ('1tsI4DVVwj2XkMgT-xyG5YCRemgbbYK-3', 'مراجعات & ملخصات', 'تطبيقات النيوماتيك والهيدروليك'),
  ('1SZq3gI9EjzsQlOcqDgvrvcPbwIc0QSEg', 'امتحانات سابقه', 'تطبيقات النيوماتيك والهيدروليك'),
  ('10UwI91FLVhlk1OhJY6XkTLJMK4mskCO3', 'سكاشن', 'تطبيقات النيوماتيك والهيدروليك'),
  ('1n0QzBrSHLiFM130b6X89UD8gHuy69qQH', 'محاضرات', 'برمجة لتطبيقات الميكاترونيكس (Matlab)'),
  ('1kW_x4x55sLBnbq2Z19xU170rcj4ZyZ8O', 'سكاشن', 'برمجة لتطبيقات الميكاترونيكس (Matlab)'),
  ('109bUa07gg7Wy421QW2Y4R6EwxDFewAwb', 'شيتات', 'برمجة لتطبيقات الميكاترونيكس (Matlab)'),
  ('14rk-FZOpccSR9z5a-RLvuFEsF0iuid0S', 'مراجعات & ملخصات', 'برمجة لتطبيقات الميكاترونيكس (Matlab)'),
  ('1BBoKFt_ni2UOOtjamGUwFgDHsTcBzatE', 'امتحانات سابقه', 'برمجة لتطبيقات الميكاترونيكس (Matlab)'),
  ('1SxIEMBVS0L2ktKEjr6-exWm0n7Ziv5mL', 'محاضرات', 'إختيار المواد'),
  ('1XDE-Ims5zFB9tEDKMjupBquLozNbpneb', 'سكاشن', 'إختيار المواد'),
  ('1GJ8yFzMO535UoPuOV-ZKRuy8M-HJVm6X', 'شيتات', 'إختيار المواد'),
  ('1CCcwks2oEZj7e9lFj5TlycBK_UwsUomx', 'مراجعات & ملخصات', 'إختيار المواد'),
  ('1gNzGwEarVC5NQoe7DsHcn1sEyCvGNa4b', 'اختيار المواد (قديم)', 'إختيار المواد'),
  ('1fWuu5fYg6RNpfZ8AEA-pVUaXHMmRJ0u8', 'امتحانات سابقه', 'إختيار المواد'),
  ('1c5ZX2TyjkYhMSmV1w_V7kRhQD8LGDA-3', 'محاضرات', 'أساسيات التحكم بالحاسبات (PC)'),
  ('1QTBKPQ0ZDaQWdFlcqdrMQG20ingo-51u', 'سكاشن', 'أساسيات التحكم بالحاسبات (PC)'),
  ('13nIZJDmmnS-uZLl93bjeH1ot3mhLuyBX', 'شيتات', 'أساسيات التحكم بالحاسبات (PC)'),
  ('1qUjy1kBn5NeVsTAGUklFrEuynTCLhdzS', 'امتحانات سابقه', 'أساسيات التحكم بالحاسبات (PC)'),
  ('1XfBO61JMk3PIhz5Kdi_U-6TtGWl0rDOb', 'PC (قديم)', 'أساسيات التحكم بالحاسبات (PC)'),
  ('16VSvIbloVuVuYnBWBX2AFfat8pLf3vqU', 'مراجعات & ملخصات', 'أساسيات التحكم بالحاسبات (PC)'),
  ('12EcpSrJe80aNnX6SccYB-emD9brjr9Fd', 'محاضرات', 'المتحكم المنطقي المبرمج (PLC)'),
  ('1swV_LZMBfmrGePaozkbrIeV-P5L_Rf95', 'سكاشن', 'المتحكم المنطقي المبرمج (PLC)'),
  ('1ebrTuNgTJL-ivB7E2tmCf2LwnRrCALfw', 'شيتات', 'المتحكم المنطقي المبرمج (PLC)'),
  ('1_6NWqJvZG4cwRYkRXYFbZfR--H6lZTrh', 'مراجعات & ملخصات', 'المتحكم المنطقي المبرمج (PLC)'),
  ('1YAgp9Yx1CACuIqZRFOZlCqFpNqw0Qxho', 'امتحانات سابقه', 'المتحكم المنطقي المبرمج (PLC)'),
  ('13iV3yBJFXea2382_RUmHJOOaZBVP117P', 'محاضرات', 'ورش كهربية و الكترونية (PCB)'),
  ('1Bez6d7nFZJCLEuw_e7UiDM5f4jr6caWD', 'سكاشن', 'ورش كهربية و الكترونية (PCB)'),
  ('1JYMab9UDNLxYRyYsqerikRhw4Mm9fptI', 'شيتات', 'ورش كهربية و الكترونية (PCB)'),
  ('1ZUDcetcSB69TLjsdyECD3-bB5feGSrtx', 'ملخصات & مراجعات', 'ورش كهربية و الكترونية (PCB)'),
  ('1xAenYT2hdOiyutcdqTLIb72mYBmbu_Bs', 'امتحانات سابقه', 'ورش كهربية و الكترونية (PCB)'),
  ('1VrDo3WHmQoIhVbnrRLdMfcNKP-p7P61N', 'محاضرات', 'صيانة الأنظمة الكهروميكانيكية'),
  ('1eLkIrvS2SzTpHuzc0vSBYWAPXjQ_5KJH', 'شيتات', 'صيانة الأنظمة الكهروميكانيكية'),
  ('1BSPknNIFZp_ALzUHp60LHwEGpQ-_POpb', 'مراجعات & ملخصات', 'صيانة الأنظمة الكهروميكانيكية'),
  ('1lkfZ3IGYvRaMBwiqJ_4YbimmB-6NtZAT', 'امتحانات سابقه', 'صيانة الأنظمة الكهروميكانيكية'),
  ('13CAgJun4rQK1SWDwcYfNt3flZMy3Sz68', 'محاضرات', 'تصميم كابستون (CD)'),
  ('1ssWr3PYMuhs-desmPpsWz9L1pOZCQX2m', 'سكاشن', 'تصميم كابستون (CD)'),
  ('1eXKQ2RvJqqtYgPUQkmWnKOF6l0NH2NsS', 'شيتات', 'تصميم كابستون (CD)'),
  ('1sp8QZY24b5h30fzxrEYoRPMFGIEMc0M8', 'امتحانات سابقة', 'تصميم كابستون (CD)'),
  ('1HTuGeFDDENsSorITriEDb8AKoRUzM7g0', 'محاضرات', 'أنظمة الميكاترونيات للفنيين'),
  ('1hXoCFxZJmtvaFeDn6LUGqVTamZ9FY7av', 'شيتات', 'أنظمة الميكاترونيات للفنيين'),
  ('1CzREkDpZqkZ8qlv4WDtroPnMW5rkUbyl', 'مراجعات & ملخصات', 'أنظمة الميكاترونيات للفنيين'),
  ('1GMBdv6jPz_9X_Toc9Nidghx8JryS0udu', 'امتحانات سابقة', 'أنظمة الميكاترونيات للفنيين'),
  ('1RDO_3JSSg3SymP4y2qqH41FwNqoklTf1', 'محاضرات', 'مقرر إختياري (تكنولوجيا التصنيع)'),
  ('1A6SNwZLCzO-6s6S2ApnoIneJSdv-Qs71', 'شيتات', 'مقرر إختياري (تكنولوجيا التصنيع)'),
  ('1n4Uyyv5s71ET4uZQq6gtxanr1lYsdSIb', 'ملخصات & مراجعات', 'مقرر إختياري (تكنولوجيا التصنيع)'),
  ('1aF58PuB3SNOKOgGLYwSmdwfndfSjEYMK', 'امتحانات سابقة', 'مقرر إختياري (تكنولوجيا التصنيع)'),
  ('1N0ry0opTxcYzK9AgSp8occyPIP8UMtsA', 'محاضرات', 'المشاريع وريادة الاعمال'),
  ('1MK4SZhCX2nt9KFLQaqT_QS7fK-yp8MlZ', 'شيتات', 'المشاريع وريادة الاعمال'),
  ('1hKzorJoUcoDj1iLqJDSxwTupydB8rMVG', 'مراجعات & ملخصات', 'المشاريع وريادة الاعمال'),
  ('12bNvloPd4QzZI7kbNMSKdw7PPbV8N3NF', 'امتحانات سابقه', 'المشاريع وريادة الاعمال'),
  ('1P0HXpJRdNjvzYc1udkFyXte3QhrEEh92', 'محاضرات', '3D CAD'),
  ('1Jt8YBSrRxQamBdD05PnCcLyMKvWXrao-', 'شيتات', '3D CAD'),
  ('1ebvvhu_703eW2mgPVcmVjwyrbVObJqGL', 'امتحانات سابقة', '3D CAD'),
  ('1Ol3EBQjoPQhV_W2Xh7izbEzFJYsAgxMP', 'ملاحظات', '3D CAD'),
  ('1mp9st8Rv-QYDvb5oy7gglgTROM5P1lhn', 'محاضرات التفاضل', 'Mathematics'),
  ('1S_dYWb8auj-6WH0UZqRuJdN33vF7EnNy', 'محاضرات التكامل', 'Mathematics'),
  ('1cL82QivlBdKUlXJgNhvRB3Q0n3zxY6oH', 'شيتات', 'Mathematics'),
  ('1XGdmwprk2HePuOIcArUqnKhGqeD-JHoe', 'امتحانات سابقة', 'Mathematics'),
  ('176Jr35qEF5Emof1g0twefdXwTWSd0G7S', 'ملاحظات', 'Mathematics'),
  ('1Mp7zeDvtxyp7XVswNvYngsfybVw0l4Vt', 'محاضرات', 'Robotics'),
  ('1zsY0x8OaID2Slr6gOikavNTHpj-HuRXb', 'شيتات', 'Robotics'),
  ('1U0r1h6Ikgd82liSs0TIXQY8a7wajyjYi', 'امتحانات سابقة', 'Robotics'),
  ('15ttRMtIg7V6BtcJ-3jHCAurd9d2TJjeC', 'ملاحظات', 'Robotics'),
  ('1Ih4sZqw3MR0Y_lPxK3Noqc6QxaYRQdh9', 'محاضرات', 'Sensors'),
  ('14wixnIsWpViQrkPGgffGsglXrGKFn3In', 'شيتات', 'Sensors'),
  ('1DEYr5oFFhWIPsGIFij4WENLbv95VNhS4', 'امتحانات سابقة', 'Sensors'),
  ('19nURZM7im0iFRAptOtBQz-M4v9ILjXQe', 'ملاحظات', 'Sensors'),
  ('1mMsFb62zDhiwJVAosaePiGwq3VVikAHE', 'محاضرات', 'تحكم آلي'),
  ('1N8Rfc0IkNE4Ji0Yvr978GQBBtzK2XdcO', 'شيتات', 'تحكم آلي'),
  ('1DGZ4ZsjEJyUesabVBp4mC4u9Dt2VeakL', 'امتحانات سابقة', 'تحكم آلي'),
  ('1KMMI9S7AdWuC18iNR0HTcxlMyoAvZ324', 'ملاحظات', 'تحكم آلي'),
  ('1Oc6nyWqWYF5DzLzG4zS6vNLEVgpMQo6d', 'محاضرات', 'C N C Technology'),
  ('1jFh1VZeGb0SP2olvAWvTuFfTLzWueNV1', 'الشيتات', 'C N C Technology'),
  ('1MHjY6uNxKdcFd6EMhYB-LXCgMn_dSZVc', 'امتحانات سابقة', 'C N C Technology'),
  ('1vOdu5rh9OxV9x7D8MAVEhdlAXp1RDpVI', 'ملاحظات', 'C N C Technology'),
  ('13GM2Dds5I4sJ-s2SYlqamKSbEjcnlQLD', 'محاضرات', 'Mechanism Design'),
  ('15talokoALOXRS5279YHwmZg9cKSSYI14', 'الشيتات', 'Mechanism Design'),
  ('1gUe21kDmPskcTfWXRlGHnrYWlai7zek_', 'امتحانات سابقة', 'Mechanism Design'),
  ('1oBR4thQPosBF0iMysPTkwPeaWCOOXgW7', 'ملاحظات', 'Mechanism Design'),
  ('1tddJln7fWGtVz9mxwDHvRk5Dyxp7dJCo', 'محاضرات', 'Microprocessor'),
  ('1dHhYkDjha8_ZE0BYRScuw-5b6hCRH2b7', 'الشيتات', 'Microprocessor'),
  ('1Rt24IaeJy-guQ8sGTp72pMqKVAllGqwi', 'الامتحانات', 'Microprocessor'),
  ('1qGQW0MKDA_sTk8MFQecg_b3VgYLaUlYt', 'الملاحظات', 'Microprocessor'),
  ('1PZpsrXwUwhYNk4N8pgGhCskGvqTux0-h', 'محاضرات', 'Power Electronics'),
  ('1GTRL53k0KuYJLQBojBJRIja6Tfbny_sk', 'الشيتات', 'Power Electronics'),
  ('15Kco8Zsi1LgB-403kGbHgmALKz-7w67d', 'الملاحظات', 'Power Electronics'),
  ('1F5DFnKsQRPKxXSXb2LC1LEo1u2qqBD8f', 'الامتحانات السابقة', 'Power Electronics'),
  ('14K8pksEdoC5n1BuwbqZSVXgpU8uQ4GDf', 'محاضرات', 'Production and Planning'),
  ('1SFL9PRuvTi3OpRXgUEi8PuLdAtpBiG5G', 'الشيتات', 'Production and Planning'),
  ('1DJxTKb_F8E92_jpHw9kNApSu10kIhgcm', 'الملاحظات', 'Production and Planning'),
  ('1F_4y2YuFtrqEcjoVvoa94dRdCS51lxQE', 'الامتحانات', 'Production and Planning')
on conflict (folder_id) do nothing;
-- SEED:END


-- ─────────────────────────────────────────────────────────────────────────────
-- 7) التحقق — شغّل ده بعد ما السكربت يخلص، في نفس المحرر
-- ─────────────────────────────────────────────────────────────────────────────

-- (أ) الوظيفة موجودة وشغالة وإيه مواعيدها
select jobid, jobname, schedule, active
  from cron.job
 where jobname = 'drive-watch-scan';

-- (ب) آخر نداءاتها: الحالة ووقت التشغيل (أول صف = آخر مرة)
select status, return_message, start_time
  from cron.job_run_details
 order by start_time desc
 limit 5;

-- (ج) الفولدرات: كام واحد شغال، وكام واحد خد البذرة الأولى، وآخر فحص امتى
select count(*) filter (where active)        as active_folders,
       count(*) filter (where baseline_done) as baselined,
       count(*)                              as total_folders,
       max(last_scan_at)                     as newest_scan,
       count(*) filter (where last_error is not null) as folders_with_error
  from public.drive_watch;

-- (د) الملفات اللي اتشافت (بعد أول دورة كاملة بيبدأ يزيد)
select count(*) as seen_files, max(first_seen_at) as newest_file
  from public.drive_seen_files;
