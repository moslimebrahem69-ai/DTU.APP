-- ─────────────────────────────────────────────────────────────────────────────
-- إعداد لمرة واحدة: كل اللي ناقص في قاعدة البيانات.
-- شغّله مرة واحدة من Supabase → SQL Editor → Run. كل الجمل idempotent،
-- فلو شغّلته تاني مش هيبوظ حاجة.
--
-- بيغطي:
--   1. إشعارات الطلاب (notifications + notification_reads + صلاحياتها)
--   2. صلاحيات النشر للأدمن (announcements + trainings)
--   3. عدّاد الحضور (presence_ping + presence_stats)
--   4. حفظ اشتراك البوش (save_push_subscription)
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) إشعارات الطلاب ──────────────────────────────────────────────────────────
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('training', 'course', 'update')),
  title text not null,
  body text,
  link text,
  created_at timestamptz not null default now(),
  is_active boolean not null default true
);

create table if not exists public.notification_reads (
  notification_id uuid not null references public.notifications(id) on delete cascade,
  device_id text not null,
  read_at timestamptz not null default now(),
  primary key (notification_id, device_id)
);

create index if not exists notifications_created_at_idx on public.notifications (created_at desc);
create index if not exists notification_reads_device_idx on public.notification_reads (device_id);

alter table public.notifications enable row level security;
alter table public.notification_reads enable row level security;

drop policy if exists notifications_read on public.notifications;
create policy notifications_read on public.notifications for select using (true);
drop policy if exists notifications_write on public.notifications;
create policy notifications_write on public.notifications for insert to authenticated with check (true);
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update to authenticated using (true) with check (true);

drop policy if exists notification_reads_read on public.notification_reads;
create policy notification_reads_read on public.notification_reads for select using (true);
drop policy if exists notification_reads_write on public.notification_reads;
create policy notification_reads_write on public.notification_reads for insert to anon, authenticated with check (true);
drop policy if exists notification_reads_update on public.notification_reads;
create policy notification_reads_update on public.notification_reads for update to anon, authenticated using (true) with check (true);

-- 2) صلاحيات النشر للأدمن ───────────────────────────────────────────────────
-- الأدمن بيسجل دخول بـ Supabase Auth، فدوره authenticated. الطلاب anon ومش
-- مسموح لهم يكتبوا في الجدولين دول.
alter table public.announcements enable row level security;
alter table public.trainings enable row level security;

drop policy if exists announcements_admin_insert on public.announcements;
create policy announcements_admin_insert on public.announcements for insert to authenticated with check (true);
drop policy if exists announcements_admin_update on public.announcements;
create policy announcements_admin_update on public.announcements for update to authenticated using (true) with check (true);
drop policy if exists announcements_admin_delete on public.announcements;
create policy announcements_admin_delete on public.announcements for delete to authenticated using (true);

drop policy if exists trainings_admin_insert on public.trainings;
create policy trainings_admin_insert on public.trainings for insert to authenticated with check (true);
drop policy if exists trainings_admin_update on public.trainings;
create policy trainings_admin_update on public.trainings for update to authenticated using (true) with check (true);
drop policy if exists trainings_admin_delete on public.trainings;
create policy trainings_admin_delete on public.trainings for delete to authenticated using (true);

-- 3) عدّاد الحضور ───────────────────────────────────────────────────────────
create table if not exists public.presence_sessions (
  sid text primary key,
  last_seen timestamptz not null default now()
);

create table if not exists public.presence_daily (
  day date primary key,
  peak integer not null default 0
);

alter table public.presence_sessions enable row level security;
alter table public.presence_daily enable row level security;

create or replace function public.presence_ping(p_sid text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.presence_sessions (sid, last_seen)
  values (p_sid, now())
  on conflict (sid) do update set last_seen = now();

  delete from public.presence_sessions where last_seen < now() - interval '1 day';
end;
$$;

create or replace function public.presence_stats()
returns table (live integer, peak integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  live_now integer;
  today date := current_date;
begin
  select count(*)::int into live_now
  from public.presence_sessions
  where last_seen > now() - interval '5 minutes';

  insert into public.presence_daily (day, peak)
  values (today, live_now)
  on conflict (day) do update set peak = greatest(public.presence_daily.peak, live_now);

  return query
  select live_now, d.peak
  from public.presence_daily d
  where d.day = today;
end;
$$;

revoke all on function public.presence_ping(text) from public;
revoke all on function public.presence_stats() from public;
grant execute on function public.presence_ping(text) to anon, authenticated;
grant execute on function public.presence_stats() to authenticated;

-- 4) حفظ اشتراك البوش ───────────────────────────────────────────────────────
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  academic_year text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

drop policy if exists push_subscriptions_insert on public.push_subscriptions;
create policy push_subscriptions_insert on public.push_subscriptions for insert to anon, authenticated with check (true);
drop policy if exists push_subscriptions_update on public.push_subscriptions;
create policy push_subscriptions_update on public.push_subscriptions for update to anon, authenticated using (true) with check (true);

create or replace function public.save_push_subscription(
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_academic_year text default null,
  p_user_agent text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.push_subscriptions (endpoint, p256dh, auth, academic_year, user_agent, updated_at)
  values (p_endpoint, p_p256dh, p_auth, p_academic_year, p_user_agent, now())
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh,
        auth = excluded.auth,
        academic_year = excluded.academic_year,
        user_agent = excluded.user_agent,
        updated_at = now();
end;
$$;

revoke all on function public.save_push_subscription(text, text, text, text, text) from public;
grant execute on function public.save_push_subscription(text, text, text, text, text) to anon, authenticated;
