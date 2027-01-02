-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · تصحيح فهرس مراقب الماتريال  |  drive-watch-sync.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
--
-- المشكلة اللي بيحلها: الفولدرات اللي المراقب بيلف عليها مش هي الفولدرات
-- اللي التطبيق بيعرضها، فالفولدر اللي الطالب بيرفع فيه عمره ما بيتفحص،
-- ومحدش بيوصله إشعار. الدليل: من 188 فولدر في التطبيق، اتنين بس ليهم
-- صفوف في drive_seen_files.
--
-- اللي بيعمله:
--   1. جدول كتالوج واحد (drive_watch_catalog) هو مصدر الحقيقة: بيتكتب من
--      كتالوج التطبيق نفسه، وبيستبدل نفسه في كل تشغيل.
--   2. دالة drive_watch_sync بتطابق drive_watch معاه: بتضيف الناقص،
--      وبتفعّل الموجود، وبتوقف (مش بتمسح) أي فولدر مش في الكتالوج.
--      تاريخ الملفات اللي اتشافت بيتفضل زي ما هو.
--   3. تشغيل دورة فحص واحدة على طول، بدل ما يستنى الدقيقة الجاية.
--   4. استعلامات تحقق مقروءة.
--
-- آمن لو اتشغل تاني: كل حاجة (if not exists / or replace / on conflict)،
-- والكتالوج بيتبدّل بالكامل مش بيتراكم.
-- ─────────────────────────────────────────────────────────────────────────────

-- 0) الجداول والدوال اللي المراقب محتاجها لو لسه مش متعملة ──────────────────
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.drive_watch_secret (
  id         boolean primary key default true check (id),
  token      text not null default replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now()
);
insert into public.drive_watch_secret (id) values (true) on conflict (id) do nothing;
alter table public.drive_watch_secret enable row level security;
revoke all on public.drive_watch_secret from anon, authenticated;

create table if not exists public.drive_watch (
  folder_id            text primary key,
  label                text,
  course               text,
  active               boolean not null default true,
  baseline_done        boolean not null default false,
  last_scan_at         timestamptz,
  last_ok_at           timestamptz,
  last_error           text,
  consecutive_failures integer not null default 0,
  created_at           timestamptz not null default now()
);

create table if not exists public.drive_seen_files (
  file_id       text primary key,
  folder_id     text not null,
  name          text,
  first_seen_at timestamptz not null default now()
);

-- 1) كتالوج التطبيق: مصدر الحقيقة الوحيد ────────────────────────────────────
create table if not exists public.drive_watch_catalog (
  folder_id  text primary key,
  label      text,
  course     text,
  updated_at timestamptz not null default now()
);

-- 2) المطابقة: إضافة الناقص، تفعيل الموجود، إيقاف اللي مش في الكتالوج ────────
create or replace function public.drive_watch_sync()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_added    integer := 0;
  v_enabled  integer := 0;
  v_disabled integer := 0;
  v_active   integer := 0;
begin
  -- أي فولدر في الكتالوج ونايم في المراقب: يتضاف
  with ins as (
    insert into public.drive_watch (folder_id, label, course, active)
    select c.folder_id, c.label, c.course, true
      from public.drive_watch_catalog c
     where not exists (select 1 from public.drive_watch w where w.folder_id = c.folder_id)
    returning 1
  )
  select count(*) into v_added from ins;

  -- موجود بس متوقف: يتفعّل، والاسم يتحدّث من الكتالوج
  with upd as (
    update public.drive_watch w
       set active = true,
           label  = coalesce(c.label, w.label),
           course = coalesce(c.course, w.course)
      from public.drive_watch_catalog c
     where w.folder_id = c.folder_id
       and (w.active = false or w.label is distinct from c.label or w.course is distinct from c.course)
    returning 1
  )
  select count(*) into v_enabled from upd;

  -- مش في الكتالوج: يتوقف. الصف وتاريخ الملفات بيفضلوا زي ما هم.
  with off as (
    update public.drive_watch w
       set active = false
     where w.active = true
       and not exists (select 1 from public.drive_watch_catalog c where c.folder_id = w.folder_id)
    returning 1
  )
  select count(*) into v_disabled from off;

  select count(*) into v_active from public.drive_watch where active;

  return jsonb_build_object(
    'added', v_added,
    'enabled', v_enabled,
    'disabled', v_disabled,
    'active_folders', v_active
  );
end;
$$;

revoke all on function public.drive_watch_sync() from public, anon, authenticated;

-- 3) الكتالوج الحالي من التطبيق: 188 فولدر ──────────────────────────────────
-- (بيتبدّل بالكامل في كل تشغيل، فمفيش صفوف قديمة بتفضل معلّقة)
delete from public.drive_watch_catalog;
insert into public.drive_watch_catalog (folder_id, label, course) values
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
  ('1SxIEMBVS0L2ktKEjr6-exWm0n7Ziv5mL', 'محاضرات', 'اختيار المواد'),
  ('1XDE-Ims5zFB9tEDKMjupBquLozNbpneb', 'سكاشن', 'اختيار المواد'),
  ('1GJ8yFzMO535UoPuOV-ZKRuy8M-HJVm6X', 'شيتات', 'اختيار المواد'),
  ('1CCcwks2oEZj7e9lFj5TlycBK_UwsUomx', 'مراجعات & ملخصات', 'اختيار المواد'),
  ('1gNzGwEarVC5NQoe7DsHcn1sEyCvGNa4b', 'اختيار المواد (قديم)', 'اختيار المواد'),
  ('1fWuu5fYg6RNpfZ8AEA-pVUaXHMmRJ0u8', 'امتحانات سابقه', 'اختيار المواد'),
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
  ('1RDO_3JSSg3SymP4y2qqH41FwNqoklTf1', 'محاضرات', 'مقرر اختياري (تكنولوجيا التصنيع)'),
  ('1A6SNwZLCzO-6s6S2ApnoIneJSdv-Qs71', 'شيتات', 'مقرر اختياري (تكنولوجيا التصنيع)'),
  ('1n4Uyyv5s71ET4uZQq6gtxanr1lYsdSIb', 'ملخصات & مراجعات', 'مقرر اختياري (تكنولوجيا التصنيع)'),
  ('1aF58PuB3SNOKOgGLYwSmdwfndfSjEYMK', 'امتحانات سابقة', 'مقرر اختياري (تكنولوجيا التصنيع)'),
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

on conflict (folder_id) do update
  set label = excluded.label,
      course = excluded.course,
      updated_at = now();

-- المطابقة نفسها
select public.drive_watch_sync() as sync_result;

-- 4) دورة فحص واحدة على طول ─────────────────────────────────────────────────
-- نفس اللي الجدولة بتعمله كل دقيقة، بس من غير ما نستنى.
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
) as kicked_cycle;

-- 5) تحقق مقروء ────────────────────────────────────────────────────────────

-- (أ) فولدرات التطبيق اللي المراقب بيلف عليها فعلاً
select count(*) filter (where active)         as watching_now,
       count(*) filter (where baseline_done)  as baselined,
       count(*) filter (where active and last_scan_at is not null) as scanned_at_least_once,
       max(last_scan_at)                      as newest_scan
  from public.drive_watch
 where folder_id in (select folder_id from public.drive_watch_catalog);

-- (ب) اللي اتوقف (فولدرات مش في التطبيق) — بيتوقف مش بيتمسح
select count(*) as stopped_folders
  from public.drive_watch
 where active = false;

-- (ج) آخر ملف اتشاف
select count(*) as seen_files, max(first_seen_at) as newest_file
  from public.drive_seen_files;

-- (د) الوظيفة شغالة؟
select jobname, schedule, active from cron.job where jobname = 'drive-watch-scan';
