-- إبقاء مشروع Supabase صاحي: وظيفة يومية جوه الداتابيز نفسها.
--
-- المشروع على الخطة المجانية بيتوقف لو النشاط قلّ ٧ أيام (ساعتها الداتابيز
-- والـAPI والـstorage بيقفوا مع بعض). الوظيفة دي بتعمل قراءة تافهة كل يوم،
-- فالنشاط ما بيقلّش.
--
-- إزاي تشغّله:
-- ١) فعّل الامتداد من الداشبورد: Database → Extensions → دوّر على "pg_cron" → Enable.
--    (أو سيب السطر الأول تحت يشغّله؛ لو رفض صلاحيات، استخدم الداشبورد.)
-- ٢) شغّل باقي الملف في SQL Editor مرة واحدة.
--
-- الوقت بتوقيت الداتابيز (UTC على Supabase)، يعني ٠٤:٠٠ UTC = ٠٦:٠٠ بتوقيت مصر.

create extension if not exists pg_cron;

-- نفس الاسم بيستبدل الوظيفة القديمة بدل ما يعمل نسخة تانية.
select cron.schedule(
  'dtu-keepalive',
  '0 4 * * *',
  $$select count(*) from public.trainings;$$
);

-- للتأكد إنها اتسجلت وشغالة:
--   select jobid, jobname, schedule, active from cron.job;
-- وللتحقق من آخر تشغيلاتها (بتظهر بعد أول يوم):
--   select jobid, status, return_message, start_time
--   from cron.job_run_details order by start_time desc limit 5;

-- ملاحظة مهمة: وظيفة pg_cron بتشتغل جوه بوستجرس كوظيفة داخلية. Supabase بيقيس
-- «نشاط المستخدم» على الداتابيز، ومش مضمون إن الوظيفة الداخلية تتحسب ضمنه.
-- عشان كده فيه كمان /api/keepalive مع Vercel Cron — الطلب ده بيعدي على الـAPI
-- بمفتاح التطبيق، وده نشاط مستخدم مؤكد. الاتنين مع بعض: واحد جوه وواحد بره.
