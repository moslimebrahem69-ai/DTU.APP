-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · تقدّم الكورسات  |  course_progress table
-- Paste once into the Supabase SQL Editor (project dtu-learning-hub).
-- Safe to paste a second time: every statement is guarded.
--
-- A row is one student's ticks in one course. The app writes it only when a
-- Supabase session exists; with no session the checklist stays on the device
-- (localStorage) and nothing here is touched.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.course_progress (
  user_id      uuid not null references auth.users (id) on delete cascade,
  course_id    text not null,
  lessons_done int[] not null default '{}',
  updated_at   timestamptz not null default now(),
  primary key (user_id, course_id)
);

-- one row per student per course is the key, so the app can upsert blind
create index if not exists course_progress_user_idx on public.course_progress (user_id);

-- updated_at keeps its own time, whoever writes the row
create or replace function public.touch_course_progress()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists course_progress_touch on public.course_progress;
create trigger course_progress_touch
  before update on public.course_progress
  for each row
  execute function public.touch_course_progress();

alter table public.course_progress enable row level security;

-- A student reads and writes only their own rows: the policy compares the row
-- owner with the id of the session that is asking. No session, no rows.
drop policy if exists "course_progress_own_rows" on public.course_progress;
create policy "course_progress_own_rows" on public.course_progress
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
