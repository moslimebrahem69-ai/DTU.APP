-- سجل فجوات المعرفة لحنكش.
-- شغّل الملف ده مرة واحدة في Supabase (SQL Editor). الـ API بيكتب فيه
-- عن طريق دالة hanaksh_log_gap، والقراءة بتتم من التقارير أو من الاستعلامات تحت.

create table if not exists public.hanaksh_gap_log (
  id            bigserial primary key,
  question      text        not null,
  question_norm text        not null unique,
  main_class    text,
  sub_class     text,
  university    text,
  state         text        not null check (state in ('no_retrieval', 'refusal', 'covered')),
  top_chunk     text,
  score         numeric,
  refused       boolean     not null default false,
  repeat_count  integer     not null default 1,
  first_seen    timestamptz not null default now(),
  last_seen     timestamptz not null default now()
);

create index if not exists hanaksh_gap_log_last_seen_idx on public.hanaksh_gap_log (last_seen desc);
create index if not exists hanaksh_gap_log_class_idx     on public.hanaksh_gap_log (main_class, sub_class);
create index if not exists hanaksh_gap_log_uni_idx       on public.hanaksh_gap_log (university);

-- الدالة اللي الـ API بينادي عليها: تسجيل مع تكرار بدون تكرار صفوف.
create or replace function public.hanaksh_log_gap(
  p_question      text,
  p_question_norm text,
  p_main_class    text,
  p_sub_class     text,
  p_university    text,
  p_state         text,
  p_top_chunk     text,
  p_score         numeric,
  p_refused       boolean
) returns void
language plpgsql
security definer
as $$
begin
  insert into public.hanaksh_gap_log
    (question, question_norm, main_class, sub_class, university, state, top_chunk, score, refused)
  values
    (p_question, p_question_norm, p_main_class, p_sub_class, p_university, p_state, p_top_chunk, p_score, coalesce(p_refused, false))
  on conflict (question_norm) do update set
    repeat_count = public.hanaksh_gap_log.repeat_count + 1,
    last_seen    = now(),
    state        = excluded.state,
    refused      = public.hanaksh_gap_log.refused or excluded.refused;
end;
$$;

grant execute on function public.hanaksh_log_gap(text, text, text, text, text, text, text, numeric, boolean) to anon, authenticated;

-- تقرير دوري: أكتر الأسئلة اللي بتتكرر ولسه من غير إجابة.
create or replace view public.hanaksh_gap_top as
  select main_class, sub_class, question, repeat_count, state, university, last_seen
  from public.hanaksh_gap_log
  order by repeat_count desc, last_seen desc;

-- المواضيع الأقل تغطية.
create or replace view public.hanaksh_gap_by_topic as
  select main_class,
         coalesce(sub_class, '—') as sub_class,
         count(*)                as questions,
         sum(repeat_count)       as asked,
         sum(case when state = 'no_retrieval' then 1 else 0 end) as no_retrieval,
         sum(case when refused then 1 else 0 end)                as refused
  from public.hanaksh_gap_log
  group by main_class, sub_class
  order by asked desc;

-- الجامعات اللي بياناتها ناقصة.
create or replace view public.hanaksh_gap_by_university as
  select university, count(*) as questions, sum(repeat_count) as asked
  from public.hanaksh_gap_log
  where university is not null
  group by university
  order by asked desc;

-- أسئلة قديمة محتاجة مراجعة (آخر مرة اتسألت من أكتر من 30 يوم).
create or replace view public.hanaksh_gap_stale as
  select question, main_class, repeat_count, last_seen
  from public.hanaksh_gap_log
  where last_seen < now() - interval '30 days'
  order by last_seen asc;
