-- ─────────────────────────────────────────────────────────────────────────────
-- DTU · سجل التغييرات  |  admin-audit.sql
-- الصق الملف ده مرة واحدة في Supabase → SQL Editor → Run.
-- كل جملة محمية، فالتشغيل التاني مش بيبوظ حاجة.
--
-- اللي بيعمله: جدول واحد، append-only، بيسجّل كل فعل إداري: مين عمله، إمتى،
-- على إيه، وإيه اللي اتغير. مفيش update ولا delete عليه، فاللي اتكتب مابيتمسحش.
-- القراءة للإدارة بس.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.admin_audit (
  id          bigserial primary key,
  actor_email text,
  actor_id    uuid,
  action      text not null,
  target      text,
  meta        jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists admin_audit_created_idx on public.admin_audit (created_at desc);
create index if not exists admin_audit_action_idx  on public.admin_audit (action, created_at desc);

alter table public.admin_audit enable row level security;

drop policy if exists admin_audit_read on public.admin_audit;
create policy admin_audit_read on public.admin_audit
  for select to authenticated using (public.is_admin());

drop policy if exists admin_audit_insert on public.admin_audit;
create policy admin_audit_insert on public.admin_audit
  for insert to authenticated with check (public.is_admin());

-- مفيش policy للـ update أو الـ delete: السجل بيزيد ومابيتعدلش.
revoke update, delete on public.admin_audit from anon, authenticated;
