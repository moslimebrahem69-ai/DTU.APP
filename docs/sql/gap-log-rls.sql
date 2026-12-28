-- قفل جدول أسئلة حنكش: الصفوف مش بتتقرا بمفتاح التطبيق (anon)، والكتابة شغالة زي ما هي.
-- شغّل الملف ده مرة واحدة في Supabase (SQL Editor)، بعد gap-log.sql وanalytics.sql.
--
-- إزاي الكتابة بتفضل شغالة من غير ما نفتح INSERT للـanon:
-- التطبيق ما بيكتبش في الجدول مباشرة، هو بينادي الدالة public.hanaksh_log_gap،
-- والدالة security definer يعني بتشتغل بصلاحية اللي عملها (postgres) وبتتخطى RLS.
-- فبنقفل الجدول تماماً على anon/authenticated، وبنسيب الدالة زي ما هي.
-- ده أضيق من إننا نعمل policy للـINSERT: policy مفتوحة معناها أي حد معاه مفتاح
-- التطبيق يقدر يرمي صفوف في الجدول من غير ما يعدي على الدالة.

alter table public.hanaksh_gap_log enable row level security;

revoke all on public.hanaksh_gap_log from anon, authenticated;
revoke all on sequence public.hanaksh_gap_log_id_seq from anon, authenticated;

-- الكتابة: الدالة بس، ودي اللي التطبيق بينادي عليها فعلاً.
grant execute on function public.hanaksh_log_gap(text, text, text, text, text, text, text, numeric, boolean)
  to anon, authenticated;

-- الـviews بتتخلق افتراضياً وبتشتغل بصلاحية المالك، وده بيتخطى RLS.
-- فبنخليها security_invoker (يعني تحترم صلاحية اللي بيقرا) ونشيل صلاحية القراءة
-- من anon/authenticated. القوائم دي هي نفس اللي بتتخلق في gap-log.sql وanalytics.sql.
do $$
declare
  v text;
  views text[] := array[
    'hanaksh_gap_top',
    'hanaksh_gap_by_topic',
    'hanaksh_gap_by_university',
    'hanaksh_gap_stale',
    'hanaksh_questions_top',
    'hanaksh_gap_only',
    'hanaksh_gap_topics'
  ];
begin
  foreach v in array views loop
    if to_regclass('public.' || v) is not null then
      execute format('alter view public.%I set (security_invoker = true)', v);
      execute format('revoke all on public.%I from anon, authenticated', v);
    end if;
  end loop;
end $$;

-- للتأكيد بعد التشغيل:
-- ١) من التطبيق: اسأل حنكش سؤال، لازم صف جديد يظهر في الجدول (من الـSQL Editor هنا).
-- ٢) من المتصفح بمفتاح anon: القراءة المباشرة بترجع [] أو خطأ صلاحيات، مش الصفوف.
--    select count(*) from public.hanaksh_gap_log;   -- من هنا شغال عادي (postgres بيتخطى RLS)
