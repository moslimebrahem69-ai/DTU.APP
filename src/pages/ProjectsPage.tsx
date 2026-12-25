import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderKanban, Loader2, Phone, Plus, Wallet, X } from 'lucide-react';
import {
  KIND_LABELS,
  KIND_ORDER,
  PART_FORMS,
  STATUS_LABELS,
  STATUS_ORDER,
  TASK_FORMS,
  arNum,
  countLabel,
  countWord,
  createProject,
  dueLabel,
  getStudentPhone,
  normalizeEgyptPhone,
  phoneDisplay,
  setStudentPhone,
  egpFromPiastres,
  fetchAllParts,
  fetchAllTasks,
  fetchProjects,
  parseArabicDate,
  partsTotals,
  shortDate,
  type Project,
  type ProjectKind,
  type ProjectStatus,
} from '../lib/projects';

const inputCls =
  'w-full rounded-[10px] border border-hair bg-card px-2.5 py-2 text-body text-ink placeholder:text-muted-ink focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15';
const labelCls = 'mb-1 block px-0.5 text-label font-semibold text-sub';

function KindBadge({ kind }: { kind: ProjectKind }) {
  const tone =
    kind === 'graduation'
      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400'
      : kind === 'personal'
      ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400'
      : 'bg-brand-tint text-brand border-brand-hair';
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-micro font-semibold ${tone}`}>
      {KIND_LABELS[kind]}
    </span>
  );
}

function StatusPill({ status }: { status: ProjectStatus }) {
  const tone =
    status === 'active'
      ? 'bg-brand text-brand-ink border-brand'
      : status === 'done'
      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400'
      : status === 'paused'
      ? 'bg-track text-sub border-hair'
      : 'bg-card text-muted-ink border-hair';
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-micro font-semibold ${tone}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

interface CardStats {
  parts: number;
  total: number;
  remaining: number;
  remainingCount: number;
  tasks: number;
  tasksDone: number;
}

function StatCell({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 px-2.5 py-2">
      <div className="text-micro text-muted-ink">{label}</div>
      <div className="mt-0.5 truncate text-body font-bold text-ink tnum">{value}</div>
      {hint && <div className="mt-0.5 truncate text-micro text-muted-ink">{hint}</div>}
    </div>
  );
}

function ProjectCard({ project, stats }: { project: Project; stats: CardStats }) {
  const navigate = useNavigate();
  const due = dueLabel(project.due_date);
  const overdue = due?.startsWith('متأخر');
  const taskPercent = stats.tasks > 0 ? Math.round((stats.tasksDone / stats.tasks) * 100) : 0;

  return (
    <button
      type="button"
      onClick={() => navigate(`/projects/${project.id}`)}
      className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-hair bg-card text-start transition-colors hover:border-brand/40 cursor-pointer"
    >
      <div className="p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <KindBadge kind={project.kind} />
          <StatusPill status={project.status} />
          {due && (
            <span
              className={`ms-auto whitespace-nowrap rounded-full px-2 py-0.5 text-micro font-semibold ${
                overdue ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' : 'bg-brand-tint text-brand'
              }`}
            >
              {due}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 text-title font-bold leading-snug text-ink">{project.title}</h3>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-label text-sub">
          {project.course && <span className="truncate">{project.course}</span>}
          {project.course && project.due_date && <span className="text-hair">·</span>}
          {project.due_date && <span className="whitespace-nowrap">{shortDate(project.due_date)}</span>}
        </div>

        {stats.tasks > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-track">
              <i className="block h-full rounded-full bg-brand" style={{ width: `${taskPercent}%` }} />
            </div>
            <span className="whitespace-nowrap text-micro font-semibold text-muted-ink tnum">
              {arNum(stats.tasksDone)} من {arNum(stats.tasks)} {countWord(stats.tasks, TASK_FORMS)}
            </span>
          </div>
        )}
      </div>

      <div className="mt-auto grid grid-cols-3 divide-x divide-x-reverse divide-hair border-t border-hair bg-canvas/60">
        <StatCell
          label="التكلفة"
          value={stats.parts > 0 ? egpFromPiastres(stats.total) : '—'}
          hint={stats.parts > 0 ? countLabel(stats.parts, PART_FORMS) : 'مفيش مكونات مسجلة'}
        />
        <StatCell
          label="فاضل تجيب"
          value={stats.parts === 0 ? '—' : stats.remainingCount === 0 ? 'خلصت' : egpFromPiastres(stats.remaining)}
          hint={
            stats.parts === 0
              ? 'ابدا سجّل المكونات'
              : stats.remainingCount === 0
              ? 'كل المكونات اتجابت'
              : countLabel(stats.remainingCount, PART_FORMS)
          }
        />
        <StatCell
          label="المهام"
          value={stats.tasks > 0 ? `${arNum(stats.tasksDone)} / ${arNum(stats.tasks)}` : '—'}
          hint={stats.tasks > 0 ? (stats.tasksDone === stats.tasks ? 'خلصت كلها' : 'لسه فاضل') : 'مفيش مهام'}
        />
      </div>
    </button>
  );
}

function PhoneCard({
  mode,
  onDone,
  onCancel,
}: {
  mode: 'ask' | 'change';
  onDone: (value: string) => void;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState(getStudentPhone() ? phoneDisplay(getStudentPhone()) : '');
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const res = normalizeEgyptPhone(value);
    if (res.error || !res.value) {
      setError(res.error ?? 'اكتب رقم موبايل مصري صحيح');
      return;
    }
    setStudentPhone(res.value);
    onDone(res.value);
  }

  return (
    <div className="w-full rounded-2xl border border-hair bg-card p-3.5">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand">
        <Phone className="h-5 w-5" />
      </div>
      <h2 className="mt-2.5 text-center text-title font-bold text-ink">
        {mode === 'ask' ? 'اكتب رقم موبايلك' : 'غيّر رقم الموبايل'}
      </h2>
      <p className="mx-auto mt-1 max-w-[19rem] text-center text-body-sm text-sub">
        {mode === 'ask'
          ? 'مشاريعك بتتحفظ على رقمك، عشان تلاقيها تاني على نفس المتصفح. مفيش إيميل ولا باسورد ولا كود تحقق.'
          : 'لو غيّرت الرقم، المشاريع المحفوظة على الرقم القديم مش هتظهر هنا.'}
      </p>

      <input
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
        }}
        inputMode="tel"
        dir="ltr"
        placeholder="01012345678"
        className="tnum mx-auto mt-3 block w-full max-w-[15rem] rounded-[10px] border border-hair bg-card px-3 py-2 text-center text-body text-ink placeholder:text-muted-ink focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15"
      />

      {error && <p className="mt-1.5 text-center text-label font-semibold text-rose-600 dark:text-rose-400">{error}</p>}

      <div className="mx-auto mt-3 flex max-w-[15rem] gap-2">
        <button
          type="button"
          onClick={submit}
          className="h-9 flex-1 rounded-[10px] bg-brand text-body font-semibold text-brand-ink hover:opacity-90 cursor-pointer"
        >
          {mode === 'ask' ? 'كمّل' : 'غيّر الرقم'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-9 rounded-[10px] border border-hair px-3 text-body font-semibold text-sub hover:text-ink cursor-pointer"
          >
            إلغاء
          </button>
        )}
      </div>
    </div>
  );
}

function AddProjectForm({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<ProjectKind>('course');
  const [course, setCourse] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [due, setDue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    const clean = title.trim();
    if (clean.length < 3) {
      setError('اكتب اسم المشروع');
      return;
    }
    const parsed = parseArabicDate(due);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    setSaving(true);
    const res = await createProject({
      title: clean,
      kind,
      course: course.trim(),
      status,
      due_date: parsed.iso,
    });
    setSaving(false);
    if (res.error || !res.row) {
      setError('مقدرتش أحفظ المشروع. جرّب تاني.');
      return;
    }
    onCreated(res.row.id);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-hair bg-card p-3"
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-body font-bold text-ink">مشروع جديد</h3>
        <button
          type="button"
          onClick={onClose}
          className="grid h-7 w-7 place-items-center rounded-lg text-muted-ink hover:bg-track hover:text-ink cursor-pointer"
          aria-label="إلغاء"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-2">
        <div>
          <label className={labelCls}>اسم المشروع</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: ذراع روبوتي بثلاث درجات حرية"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>نوع المشروع</label>
          <div className="grid grid-cols-3 gap-1.5">
            {KIND_ORDER.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`h-8 rounded-[10px] border text-label font-semibold transition-colors cursor-pointer ${
                  kind === k
                    ? 'border-brand bg-brand text-brand-ink'
                    : 'border-hair bg-card text-sub hover:border-brand/40'
                }`}
              >
                {KIND_LABELS[k]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelCls}>المادة (اختياري)</label>
            <input
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="التحكم الآلي"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>آخر ميعاد (اختياري)</label>
            <input
              value={due}
              onChange={(e) => setDue(e.target.value)}
              inputMode="numeric"
              placeholder="١٥/١/٢٠٢٧"
              className={`${inputCls} tnum`}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>الحالة</label>
          <div className="grid grid-cols-4 gap-1.5">
            {STATUS_ORDER.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`h-8 rounded-[10px] border text-label font-semibold transition-colors cursor-pointer ${
                  status === s
                    ? 'border-brand bg-brand text-brand-ink'
                    : 'border-hair bg-card text-sub hover:border-brand/40'
                }`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="px-0.5 text-label font-semibold text-rose-600 dark:text-rose-400">{error}</p>}

        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-[10px] bg-brand text-body font-semibold text-brand-ink transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          اعمل المشروع
        </button>
      </div>
    </motion.div>
  );
}

export function ProjectsPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Project[]>([]);
  const [parts, setParts] = useState<Array<{ project_id: string; qty: number; unit_price: number; bought: boolean }>>([]);
  const [tasks, setTasks] = useState<Array<{ project_id: string; done: boolean }>>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [phone, setPhone] = useState<string | null>(() => getStudentPhone());
  const [changingPhone, setChangingPhone] = useState(false);

  async function load() {
    setLoading(true);
    const projectsRes = await fetchProjects();
    if (projectsRes.missing) {
      setRows([]);
      setParts([]);
      setTasks([]);
      setMissing(true);
      setLoading(false);
      return;
    }
    const [partsRes, tasksRes] = await Promise.all([fetchAllParts(), fetchAllTasks()]);
    setRows(projectsRes.rows);
    setParts(partsRes.rows);
    setTasks(tasksRes.rows);
    setMissing(false);
    setLoading(false);
  }

  useEffect(() => {
    if (!phone) {
      setLoading(false);
      return;
    }
    void load();
  }, [phone]);

  if (!phone) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 pb-4">
        <div>
          <h1 className="text-head font-bold text-ink">مشروعي</h1>
          <p className="mt-0.5 text-label text-sub">
            كل مشروع في مكان واحد: المكونات وسعرها، فاضل تجيب إيه بكام، والمهام لحد التسليم.
          </p>
        </div>
        <div className="flex min-h-[calc(100dvh-16rem)] items-center justify-center">
          <PhoneCard mode="ask" onDone={(v) => setPhone(v)} />
        </div>
      </div>
    );
  }

  const statsByProject = useMemo(() => {
    const map = new Map<string, CardStats>();
    for (const project of rows) {
      map.set(project.id, { parts: 0, total: 0, remaining: 0, remainingCount: 0, tasks: 0, tasksDone: 0 });
    }
    const partsByProject = new Map<string, typeof parts>();
    for (const part of parts) {
      const list = partsByProject.get(part.project_id) ?? [];
      list.push(part);
      partsByProject.set(part.project_id, list);
    }
    for (const [projectId, list] of partsByProject) {
      const stats = map.get(projectId);
      if (!stats) continue;
      const totals = partsTotals(list);
      stats.parts = totals.totalCount;
      stats.total = totals.total;
      stats.remaining = totals.remainingTotal;
      stats.remainingCount = totals.remainingCount;
    }
    for (const task of tasks) {
      const stats = map.get(task.project_id);
      if (!stats) continue;
      stats.tasks += 1;
      if (task.done) stats.tasksDone += 1;
    }
    return map;
  }, [rows, parts, tasks]);

  const ordered = useMemo(() => {
    const rank: Record<ProjectStatus, number> = { active: 0, idea: 1, paused: 2, done: 3 };
    return [...rows].sort((a, b) => {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
      if (a.due_date) return -1;
      if (b.due_date) return 1;
      return b.created_at.localeCompare(a.created_at);
    });
  }, [rows]);

  const grandRemaining = useMemo(() => {
    let sum = 0;
    let count = 0;
    for (const project of rows) {
      if (project.status === 'done') continue;
      const stats = statsByProject.get(project.id);
      if (!stats) continue;
      sum += stats.remaining;
      count += stats.remainingCount;
    }
    return { sum, count };
  }, [rows, statsByProject]);

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-4 lg:max-w-5xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-head font-bold text-ink">مشروعي</h1>
          <p className="mt-0.5 text-label text-sub">
            كل مشروع في مكان واحد: المكونات وسعرها، فاضل تجيب إيه بكام، والمهام لحد التسليم.
          </p>
        </div>
        {!showForm && rows.length > 0 && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[10px] bg-brand px-2.5 text-label font-semibold text-brand-ink hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            مشروع
          </button>
        )}
      </div>

      {changingPhone ? (
        <PhoneCard
          mode="change"
          onDone={(v) => {
            setChangingPhone(false);
            setPhone(v);
          }}
          onCancel={() => setChangingPhone(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setChangingPhone(true)}
          className="inline-flex items-center gap-1.5 self-start px-0.5 text-micro font-semibold text-muted-ink hover:text-ink cursor-pointer tnum"
        >
          <Phone className="h-3 w-3" />
          مشاريعك على الرقم {phoneDisplay(phone)}
          <span className="text-hair">·</span>
          <span className="text-brand">تغيير</span>
        </button>
      )}

      {showForm && (
        <AddProjectForm
          onClose={() => setShowForm(false)}
          onCreated={(id) => navigate(`/projects/${id}`)}
        />
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-hair bg-card py-12 text-muted-ink">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : missing ? (
        <div className="flex min-h-[calc(100dvh-14rem)] items-center justify-center">
        <div className="w-full rounded-2xl border border-dashed border-hair bg-card px-4 py-8 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand">
            <FolderKanban className="h-5 w-5" />
          </div>
          <h3 className="mt-2.5 text-title font-bold text-ink">مشروعي لسه بيتفعّل</h3>
          <p className="mx-auto mt-1 max-w-[20rem] text-body-sm text-sub">
            محتاج جداول المشاريع في قاعدة البيانات. أول ما تتنفّذ، الصفحة دي هتشتغل على طول وهتلاقي مشاريعك هنا.
          </p>
        </div>
        </div>
      ) : rows.length === 0 ? (
        <div className="flex min-h-[calc(100dvh-14rem)] items-center justify-center">
        <div className="w-full rounded-2xl border border-dashed border-hair bg-card px-4 py-8 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand">
            <FolderKanban className="h-5 w-5" />
          </div>
          <h3 className="mt-2.5 text-title font-bold text-ink">مفيش مشاريع لسه</h3>
          <p className="mx-auto mt-1 max-w-[21rem] text-body-sm text-sub">
            سجّل مكونات المشروع وسعرها والمحل اللي هتجيبها منه، وهتشوف فاضل تجيب إيه بكام قبل ما تنزل السوق، وتتابع
            المهام لحد التسليم.
          </p>
          <div className="mx-auto mt-3 max-w-[19rem] space-y-1.5 text-start">
            {[
              'سجّل كل مكون بسعره والمحل اللي هتجيبها منه',
              'شوف فاضل تجيب إيه بكام قبل ما تنزل السوق',
              'علّم على المهام لحد التسليم',
            ].map((line, i) => (
              <div key={line} className="flex items-start gap-2">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-tint text-micro font-bold text-brand tnum">
                  {arNum(i + 1)}
                </span>
                <span className="text-label text-sub">{line}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-3.5 text-body font-semibold text-brand-ink hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            ابدأ مشروع
          </button>
        </div>
        </div>
      ) : (
        <>
          {grandRemaining.count > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-brand-hair bg-brand-tint px-3 py-2">
              <Wallet className="h-4 w-4 shrink-0 text-brand" />
              <span className="text-label text-sub">
                فاضل تجيب في مشاريعك:{' '}
                <b className="text-ink tnum">{egpFromPiastres(grandRemaining.sum)}</b> (
                {countLabel(grandRemaining.count, PART_FORMS)})
              </span>
            </div>
          )}

          <div className="grid gap-2 lg:grid-cols-2">
            {ordered.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, delay: Math.min(i * 0.03, 0.2) }}
                className="h-full"
              >
                <ProjectCard
                  project={project}
                  stats={
                    statsByProject.get(project.id) ?? {
                      parts: 0,
                      total: 0,
                      remaining: 0,
                      remainingCount: 0,
                      tasks: 0,
                      tasksDone: 0,
                    }
                  }
                />
              </motion.div>
            ))}
          </div>

        </>
      )}
    </div>
  );
}
