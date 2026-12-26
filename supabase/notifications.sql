-- إشعارات الطلاب: جدول الحملة + جدول قراءة لكل جهاز.
-- التطبيق مالوش حساب مستخدم على السيرفر (مفيش auth)، فهوية الطالب هي معرّف الجهاز
-- اللي بيتحفظ في المتصفح. كل حملة إشعار بتتعمل مرة واحدة، ولكل جهاز صف قراءة
-- فيه وقت القراءة، وده اللي بيخلي علامة «مقروء» تفضل بعد الريفريش وعلى نفس الجهاز.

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

-- التطبيق بيقرأ الإشعارات ويكتبها بمفتاح anon زي باقي جداول الموقع.
drop policy if exists notifications_read on public.notifications;
create policy notifications_read on public.notifications for select using (true);

drop policy if exists notifications_write on public.notifications;
create policy notifications_write on public.notifications for insert with check (true);

drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update using (true) with check (true);

drop policy if exists notification_reads_read on public.notification_reads;
create policy notification_reads_read on public.notification_reads for select using (true);

drop policy if exists notification_reads_write on public.notification_reads;
create policy notification_reads_write on public.notification_reads for insert with check (true);

drop policy if exists notification_reads_update on public.notification_reads;
create policy notification_reads_update on public.notification_reads for update using (true) with check (true);
