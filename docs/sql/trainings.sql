-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · التدريبات والإيفنتس  |  trainings table
-- Paste once into the Supabase SQL Editor (project dtu-learning-hub).
-- Safe to paste a second time: every statement is guarded.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.trainings (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  description     text,
  kind            text not null default 'training',
  starts_at       timestamptz not null,
  ends_at         timestamptz,
  location        text,
  application_url text,
  deadline        timestamptz,
  academic_year   text not null default 'all',
  department      text not null default 'all',
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

-- kind is one of the three the UI offers: تدريب / إيفنت / كورس
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'trainings_kind_check'
  ) then
    alter table public.trainings
      add constraint trainings_kind_check check (kind in ('training', 'event', 'course'));
  end if;
end $$;

-- an end can never come before a start
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'trainings_range_check'
  ) then
    alter table public.trainings
      add constraint trainings_range_check check (ends_at is null or ends_at >= starts_at);
  end if;
end $$;

-- the list is always ordered by date, and Home only ever asks for active rows
create index if not exists trainings_starts_at_idx on public.trainings (starts_at);
create index if not exists trainings_active_starts_idx on public.trainings (is_active, starts_at);

alter table public.trainings enable row level security;

-- Students (anon): read active rows only. This is the same access the app already
-- uses for materials, exams and announcements — the browser reads with the
-- publishable key and no session.
drop policy if exists "trainings_public_read" on public.trainings;
create policy "trainings_public_read" on public.trainings
  for select
  using (is_active = true);

-- Admin (authenticated session from the /admin login): full write access,
-- matching how materials and exams are written from the dashboard.
drop policy if exists "trainings_admin_insert" on public.trainings;
create policy "trainings_admin_insert" on public.trainings
  for insert
  to authenticated
  with check (true);

drop policy if exists "trainings_admin_update" on public.trainings;
create policy "trainings_admin_update" on public.trainings
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "trainings_admin_delete" on public.trainings;
create policy "trainings_admin_delete" on public.trainings
  for delete
  to authenticated
  using (true);

grant select on public.trainings to anon, authenticated;
grant insert, update, delete on public.trainings to authenticated;
