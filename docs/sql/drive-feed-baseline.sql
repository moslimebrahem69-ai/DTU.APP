-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · فصل الماتريال القديمة عن الجديدة  |  drive-feed-baseline.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- آمن لو اتنفذ أكتر من مرة: كل جملة محمية (if not exists / create or replace)
-- والتعبئة بتتخطى الصفوف اللي اتعلّمت خلاص.
--
-- ليه: أول فحص لأي فولدر بيسجّل كل اللي فيه كـ«بذر» بدون إشعار. الصفوف دي
-- بتتخزن في drive_seen_files زي أي ملف جديد، فالتطبيق ما كانش بيفرق بينها
-- وبين ملف نزل فعلاً بعد كده، وكان بيعرض الماتريال القديمة كإنها جديدة.
-- العمود baseline بيحل ده: البذر بيتعلّم، والقراءة بتستثنيه.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) العمود ──────────────────────────────────────────────────────────────────
alter table public.drive_seen_files
  add column if not exists baseline boolean not null default false;

-- 2) تعليم الصفوف اللي اتخزنت قبل كده ────────────────────────────────────────
-- البذر بيتكتب في جملة واحدة، فكل صفوفه ليها نفس first_seen_at بالظبط، وهو
-- نفس أقدم وقت في الفولدر. بنعلّم الصفوف اللي وقتها = أقدم وقت في فولدرها،
-- وللفولدرات اللي خلّصت بذرها بس (baseline_done = true). فولدر اتفحص فاضي
-- ولسه ما خلّصش بذر مبيتلمسش، فأول ملف ينزل فيه بيفضل «جديد» زي ما هو.
update public.drive_seen_files f
   set baseline = true
  from public.drive_watch w
 where w.folder_id = f.folder_id
   and w.baseline_done
   and f.baseline = false
   and f.first_seen_at = (
     select min(g.first_seen_at)
       from public.drive_seen_files g
      where g.folder_id = f.folder_id
   );

-- 3) كتابة البذر بعد كده بقت بتعلّم الصفوف ───────────────────────────────────
-- نفس الدالة اللي في drive-watch.sql بالحرف، والتغيير الوحيد سطر الإدخال:
-- (file_id, folder_id, name, baseline) … true.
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

    insert into public.drive_seen_files (file_id, folder_id, name, baseline)
    select e->>'id', p_folder_id, e->>'name', true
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

-- 4) القراءة بتستثني البذر ───────────────────────────────────────────────────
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
     and not f.baseline
   order by f.first_seen_at desc
   limit greatest(1, least(coalesce(p_limit, 40), 200));
$$;

revoke all on function public.drive_feed(text[], integer) from public;
grant execute on function public.drive_feed(text[], integer) to anon, authenticated;

-- فحص بعد التنفيذ: المفروض يرجّع صفر صفوف دلوقتي، لأن اللي في الجدول كله بذر.
--   select count(*) filter (where baseline) as baseline_rows,
--          count(*) filter (where not baseline) as new_rows
--     from public.drive_seen_files;
--
--   select count(*) from public.drive_feed(
--     array['1noCag9prqYdrH_G88y4qzqhL8hC2S3vS'], 10);
