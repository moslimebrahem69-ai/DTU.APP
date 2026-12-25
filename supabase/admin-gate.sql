-- بوابة الأدمن: قايدة إيميلات + RLS حقيقي
-- شغّل الكتلة دي مرة واحدة في Supabase SQL Editor بعد presence.sql
-- مفاتيح الموقع العامة (anon) بتبقى مع كل زائر، فكل قراءة مسموحة للـ anon
-- هنا معناها إنها قراءة عامة بالفعل.

-- 1) قايدة الأدمن
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);
insert into public.admins (email) values ('mos55@dtu.app')
  on conflict (email) do nothing;

alter table public.admins enable row level security;
-- من غير أي policy: محدش يقرأ الجدول ده غير الـ security definer functions

-- 2) هل اللي داخل أدمن؟
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- 3) تنظيف: امسح أي policy قديمة على الجداول دي عشان الحالة النهائية تبقى معروفة
do $$
declare
  r record;
  t text;
begin
  foreach t in array array[
    'materials','exams','trainings','announcements','announcement_comments','push_subscriptions'
  ] loop
    for r in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', r.policyname, t);
    end loop;
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- 4) اللي الطالب محتاجه فعلًا قبل ما يعمل حساب: قراءة بس
create policy "public read materials" on public.materials
  for select to anon, authenticated using (true);
create policy "public read exams" on public.exams
  for select to anon, authenticated using (true);
create policy "public read trainings" on public.trainings
  for select to anon, authenticated using (true);
create policy "public read announcements" on public.announcements
  for select to anon, authenticated using (true);
create policy "public read comments" on public.announcement_comments
  for select to anon, authenticated using (true);

-- 5) الطالب بيعلّق على الإعلانات من غير حساب، فالإضافة مفتوحة والقراءة عامة،
--    لكن التعديل والحذف للأدمن بس
create policy "students add comments" on public.announcement_comments
  for insert to anon, authenticated with check (true);

-- 6) إشعارات المتصفح: الطالب بيسجّل اشتراكه من غير حساب، لكن محدش يقرأ
--    اشتراكات حد (فيها endpoint ومفاتيح جهاز)
create policy "students subscribe" on public.push_subscriptions
  for insert to anon, authenticated with check (true);

-- 7) كل كتابة على محتوى المنصة: الأدمن بس
create policy "admin writes materials" on public.materials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin writes exams" on public.exams
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin writes trainings" on public.trainings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin writes announcements" on public.announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin writes comments" on public.announcement_comments
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes comments" on public.announcement_comments
  for delete to authenticated using (public.is_admin());
create policy "admin reads subscriptions" on public.push_subscriptions
  for select to authenticated using (public.is_admin());
create policy "admin deletes subscriptions" on public.push_subscriptions
  for delete to authenticated using (public.is_admin());

-- 8) عدّاد الحضور: من أي حساب مسجّل → للأدمن بس
create or replace function public.presence_stats()
returns table (live integer, peak integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  l integer;
  p integer;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;

  select count(*) into l
    from presence_tabs where seen_at > now() - interval '90 seconds';

  insert into presence_peak (day, peak) values (current_date, l)
    on conflict (day) do update set peak = greatest(presence_peak.peak, excluded.peak);

  select coalesce(max(peak), 0) into p from presence_peak where day = current_date;

  return query select l, p;
end;
$$;

revoke all on function public.presence_stats() from public;
grant execute on function public.presence_stats() to authenticated;

-- 9) ملفات الماتريال: القراءة عامة (لينكات الـ PDF اللي الطلبة بتفتحها)،
--    والرفع والحذف للأدمن بس
do $$
declare r record;
begin
  for r in select policyname from pg_policies where schemaname = 'storage' and tablename = 'objects' loop
    if r.policyname ilike '%materials%' then
      execute format('drop policy %I on storage.objects', r.policyname);
    end if;
  end loop;
end $$;

create policy "materials files public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'materials');
create policy "materials files admin write" on storage.objects
  for insert to authenticated with check (bucket_id = 'materials' and public.is_admin());
create policy "materials files admin update" on storage.objects
  for update to authenticated using (bucket_id = 'materials' and public.is_admin());
create policy "materials files admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'materials' and public.is_admin());

-- ملاحظة: جداول مشروعي (projects / project_parts / project_tasks) مش متلمسة هنا.
-- دي مربوطة برقم موبايل الطالب في هيدر x-student-key ومحتاجة مراجعة لوحدها،
-- لأن أي تغيير أعمى فيها بيكسر الصفحة.
