-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · ماتريال جديدة للطلاب  |  drive-feed.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- آمن لو اتنفذ أكتر من مرة (create or replace).
--
-- ليه: جدول drive_seen_files فيه الملفات اللي المراقب شافها، وسياساته
-- للأدمن بس، فالطالب مش قادر يقراه. الدالة دي بتفتح قراءة مقصوصة:
-- بترجّع صفوف الفولدرات اللي التطبيق بيطلبها بالاسم، وبس.
--
-- الفولدرات نفسها مش سر: معرّفاتها موجودة في كتالوج التطبيق ومتاحة لأي
-- زائر، فمفيش هنا تسريب. اللي مش مسموح هو إن حد يقرا الجدول كله أو يشوف
-- فولدر مش من كتالوج التطبيق — والدالة بتمنع ده لأنها بترجّع الفولدرات
-- المطلوبة في p_folders بس.
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.drive_feed(
  p_folders text[] default null,
  p_limit integer default 40
)
returns table (
  file_id       text,
  folder_id     text,
  name          text,
  first_seen_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select f.file_id, f.folder_id, f.name, f.first_seen_at
    from public.drive_seen_files f
   where coalesce(array_length(p_folders, 1), 0) > 0
     and f.folder_id = any (p_folders)
   order by f.first_seen_at desc
   limit greatest(1, least(coalesce(p_limit, 40), 200));
$$;

revoke all on function public.drive_feed(text[], integer) from public;
grant execute on function public.drive_feed(text[], integer) to anon, authenticated;

-- فحص سريع بعد التنفيذ:
--   select * from public.drive_feed(array['1noCag9prqYdrH_G88y4qzqhL8hC2S3vS'], 5);
