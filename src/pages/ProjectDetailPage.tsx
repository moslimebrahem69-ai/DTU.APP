import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpLeft,
  Check,
  CheckCircle2,
  Circle,
  Loader2,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  KIND_LABELS,
  PART_FORMS,
  STATUS_LABELS,
  STATUS_ORDER,
  TASK_FORMS,
  addPart,
  addTask,
  arNum,
  countLabel,
  deletePart,
  deleteProject,
  deleteTask,
  dueLabel,
  egp,
  egpFromPiastres,
  fetchParts,
  fetchProject,
  fetchTasks,
  parseArabicDate,
  parseMoney,
  partsTotals,
  shortDate,
  toArabicDateInput,
  updatePart,
  updateProject,
  updateTask,
  type Project,
  type ProjectPart,
  type ProjectStatus,
  type ProjectTask,
} from '../lib/projects';

const inputCls =
  'w-full rounded-[10px] border border-hair bg-card px-2.5 py-2 text-body text-ink placeholder:text-muted-ink focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15';
const labelCls = 'mb-1 block px-0.5 text-label font-semibold text-sub';
const blockCls = 'overflow-hidden rounded-2xl border border-hair bg-card';
const blockHeadCls = 'flex items-center justify-between gap-2 border-b border-hair px-3 py-2';

function BlockHead({
  icon: Icon,
  title,
  meta,
  action,
}: {
  icon: typeof Package;
  title: string;
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <div className={blockHeadCls}>
      <div className="flex min-w-0 items-center gap-1.5">
        <Icon className="h-3.5 w-3.5 shrink-0 text-brand" />
        <span className="text-body font-bold text-ink">{title}</span>
        {meta && <span className="truncate text-micro text-muted-ink tnum">{meta}</span>}
      </div>
      {action}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-hair px-2 text-micro font-semibold text-sub hover:border-brand/40 hover:text-ink cursor-pointer"
    >
      <Plus className="h-3 w-3" />
      {label}
    </button>
  );
}

/* ── المكونات ───────────────────────────────────────────────────────────── */

function PartRow({
  part,
  onToggle,
  onRemove,
}: {
  part: ProjectPart;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const line = Math.round(Number(part.qty) * Number(part.unit_price) * 100) / 100;

  return (
    <div className="flex items-start gap-2 border-b border-hair px-3 py-2 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-label={part.bought ? 'اتجاب' : 'لسه'}
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors cursor-pointer ${
          part.bought ? 'border-brand bg-brand text-brand-ink' : 'border-hair text-transparent hover:border-brand/50'
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <div className={`text-body font-semibold ${part.bought ? 'text-muted-ink line-through' : 'text-ink'}`}>
          {part.name}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-micro text-muted-ink">
          <span className="tnum whitespace-nowrap">
            {arNum(Number(part.qty))} × {egp(Number(part.unit_price))}
          </span>
          {part.store && <span className="truncate">{part.store}</span>}
          {part.url && (
            <a
              href={part.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold text-brand hover:underline"
            >
              <ArrowUpLeft className="h-2.5 w-2.5" />
              اللينك
            </a>
          )}
        </div>
      </div>

      <div className="shrink-0 text-end">
        <div className={`text-body font-bold tnum ${part.bought ? 'text-muted-ink' : 'text-ink'}`}>{egp(line)}</div>
        <button
          type="button"
          onClick={onRemove}
          className="mt-1 inline-flex text-muted-ink hover:text-rose-600 cursor-pointer"
          aria-label="امسح المكون"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function AddPartForm({
  projectId,
  open,
  onClose,
  onAdded,
}: {
  projectId: string;
  open: boolean;
  onClose: () => void;
  onAdded: (row: ProjectPart) => void;
}) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState('١');
  const [price, setPrice] = useState('');
  const [store, setStore] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function submit() {
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setError('اكتب اسم المكون');
      return;
    }
    const parsedQty = parseMoney(qty);
    const parsedPrice = parseMoney(price);
    if (parsedQty === null || parsedQty <= 0) {
      setError('الكمية لازم تكون رقم أكبر من صفر');
      return;
    }
    if (parsedPrice === null) {
      setError('اكتب السعر بالجنيه، مثال ١٤٥٫٥٠');
      return;
    }
    setSaving(true);
    const res = await addPart(projectId, {
      name: cleanName,
      qty: parsedQty,
      unit_price: parsedPrice,
      store: store.trim(),
      url: url.trim(),
    });
    setSaving(false);
    if (res.error || !res.row) {
      setError('مقدرتش أحفظ المكون. جرّب تاني.');
      return;
    }
    onAdded(res.row);
    setName('');
    setQty('١');
    setPrice('');
    setStore('');
    setUrl('');
    setError(null);
    onClose();
  }

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="border-b border-hair bg-canvas/60 px-3 py-2">
      <div className="space-y-2">
        <div>
          <label className={labelCls}>المكون</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="سيرفو MG996R" className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelCls}>الكمية</label>
            <input value={qty} onChange={(e) => setQty(e.target.value)} inputMode="decimal" className={`${inputCls} tnum`} />
          </div>
          <div>
            <label className={labelCls}>سعر الوحدة (ج.م)</label>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="decimal"
              placeholder="١٤٥٫٥٠"
              className={`${inputCls} tnum`}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelCls}>المحل (اختياري)</label>
            <input value={store} onChange={(e) => setStore(e.target.value)} placeholder="شارع عبد العزيز" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>لينك (اختياري)</label>
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className={`${inputCls} tnum`} dir="ltr" />
          </div>
        </div>
        {error && <p className="text-label font-semibold text-rose-600 dark:text-rose-400">{error}</p>}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-brand text-label font-semibold text-brand-ink hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            ضيف المكون
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              setError(null);
            }}
            className="h-8 rounded-[10px] border border-hair px-3 text-label font-semibold text-sub hover:text-ink cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ── المهام ─────────────────────────────────────────────────────────────── */

function TaskRow({
  task,
  onToggle,
  onRemove,
}: {
  task: ProjectTask;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const due = dueLabel(task.due_date);
  return (
    <div className="flex items-center gap-2 border-b border-hair px-3 py-2 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-label={task.done ? 'خلصت' : 'لسه'}
        className="shrink-0 text-brand cursor-pointer"
      >
        {task.done ? <CheckCircle2 className="h-[18px] w-[18px]" /> : <Circle className="h-[18px] w-[18px] text-muted-ink" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className={`text-body ${task.done ? 'text-muted-ink line-through' : 'text-ink'}`}>{task.title}</div>
        {task.due_date && (
          <div className="mt-0.5 text-micro text-muted-ink">
            {shortDate(task.due_date)}
            {due ? ` · ${due}` : ''}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="shrink-0 text-muted-ink hover:text-rose-600 cursor-pointer"
        aria-label="امسح المهمة"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

/* ── الصفحة ─────────────────────────────────────────────────────────────── */

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [parts, setParts] = useState<ProjectPart[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [addingPart, setAddingPart] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [taskError, setTaskError] = useState<string | null>(null);

  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [dueInput, setDueInput] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    (async () => {
      const res = await fetchProject(id);
      if (!alive) return;
      if (!res.row) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setProject(res.row);
      setDescription(res.row.description ?? '');
      setNote(res.row.note ?? '');
      setDueInput(toArabicDateInput(res.row.due_date));
      const [partsRes, tasksRes] = await Promise.all([fetchParts(id), fetchTasks(id)]);
      if (!alive) return;
      setParts(partsRes.rows);
      setTasks(tasksRes.rows);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  const totals = useMemo(() => partsTotals(parts), [parts]);
  // رقم واحد بيحسب منه الهيدر والشريط والعداد، فمستحيل يتناقضوا
  const progress = useMemo(() => {
    const total = tasks.length;
    const done = tasks.reduce((sum, task) => (task.done ? sum + 1 : sum), 0);
    return { done, total, percent: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [tasks]);

  async function saveDetails() {
    if (!project) return;
    const parsed = parseArabicDate(dueInput);
    if (parsed.error) {
      setSaveState('error');
      return;
    }
    setSaveState('saving');
    const error = await updateProject(project.id, {
      description: description.trim() || null,
      note: note.trim() || null,
      due_date: parsed.iso,
    });
    if (error) {
      setSaveState('error');
      return;
    }
    setProject({ ...project, description: description.trim() || null, note: note.trim() || null, due_date: parsed.iso });
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 1800);
  }

  async function setStatus(status: ProjectStatus) {
    if (!project || project.status === status) return;
    const previous = project.status;
    setProject({ ...project, status });
    const error = await updateProject(project.id, { status });
    if (error) setProject({ ...project, status: previous });
  }

  async function togglePart(part: ProjectPart) {
    const next = !part.bought;
    setParts((list) => list.map((p) => (p.id === part.id ? { ...p, bought: next } : p)));
    await updatePart(part.id, { bought: next });
  }

  async function removePart(id2: string) {
    setParts((list) => list.filter((p) => p.id !== id2));
    await deletePart(id2);
  }

  async function toggleTask(task: ProjectTask) {
    const next = !task.done;
    setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, done: next } : t)));
    await updateTask(task.id, { done: next });
  }

  async function removeTask(id2: string) {
    setTasks((list) => list.filter((t) => t.id !== id2));
    await deleteTask(id2);
  }

  async function submitTask() {
    if (!project) return;
    const title = newTask.trim();
    if (title.length < 2) {
      setTaskError('اكتب المهمة');
      return;
    }
    const parsed = parseArabicDate(newTaskDue);
    if (parsed.error) {
      setTaskError(parsed.error);
      return;
    }
    const res = await addTask(project.id, { title, due_date: parsed.iso });
    if (res.error || !res.row) {
      setTaskError('مقدرتش أحفظ المهمة. جرّب تاني.');
      return;
    }
    setTasks((list) => [...list, res.row as ProjectTask]);
    setNewTask('');
    setNewTaskDue('');
    setTaskError(null);
  }

  async function removeProject() {
    if (!project) return;
    const error = await deleteProject(project.id);
    if (!error) navigate('/projects');
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-3xl items-center justify-center rounded-2xl border border-hair bg-card py-12 text-muted-ink">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-hair bg-card px-4 py-8 text-center">
        <h3 className="text-title font-bold text-ink">المشروع ده مش موجود</h3>
        <p className="mx-auto mt-1 max-w-[18rem] text-body-sm text-sub">ممكن يكون اتمسح أو اللينك غلط.</p>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-3.5 text-body font-semibold text-brand-ink cursor-pointer"
        >
          كل المشاريع
        </button>
      </div>
    );
  }

  const due = dueLabel(project.due_date);

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-4 lg:max-w-5xl">
      {/* ── رأس المشروع ── */}
      <div className="rounded-2xl border border-hair bg-card p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
            {KIND_LABELS[project.kind]}
          </span>
          {project.course && <span className="text-label text-sub">{project.course}</span>}
          {due && (
            <span
              className={`ms-auto whitespace-nowrap rounded-full px-2 py-0.5 text-micro font-semibold ${
                due.startsWith('متأخر') ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' : 'bg-brand-tint text-brand'
              }`}
            >
              {due}
            </span>
          )}
        </div>

        <h1 className="mt-1.5 text-head font-bold leading-snug text-ink">{project.title}</h1>

        <div className="mt-2 flex max-w-md items-center gap-1 rounded-xl border border-hair bg-canvas p-0.5">
          {STATUS_ORDER.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatus(status)}
              className={`h-7 flex-1 rounded-lg text-label font-semibold transition-colors cursor-pointer ${
                project.status === status ? 'bg-brand text-brand-ink' : 'text-sub hover:text-ink'
              }`}
            >
              {STATUS_LABELS[status]}
            </button>
          ))}
        </div>
      </div>

      {/* ── المكونات ── */}
      <section className={blockCls}>
        <BlockHead
          icon={Package}
          title="المكونات"
          meta={parts.length > 0 ? countLabel(parts.length, PART_FORMS) : undefined}
          action={<AddButton label="مكون" onClick={() => setAddingPart((v) => !v)} />}
        />

        <AddPartForm
          projectId={project.id}
          open={addingPart}
          onClose={() => setAddingPart(false)}
          onAdded={(row) => {
            setParts((list) => [...list, row]);
            setAddingPart(false);
          }}
        />

        {parts.length === 0 ? (
          <p className="px-3 py-4 text-center text-body-sm text-sub">
            لسه مفيش مكونات. ضيف أول مكون بسعره وهتشوف إجمالي التكلفة وفاضل تجيب إيه.
          </p>
        ) : (
          parts.map((part) => (
            <PartRow key={part.id} part={part} onToggle={() => togglePart(part)} onRemove={() => removePart(part.id)} />
          ))
        )}

        {parts.length > 0 && (
          <div className="grid grid-cols-3 divide-x divide-x-reverse divide-hair border-t border-hair bg-canvas/60">
            <div className="px-2.5 py-2">
              <div className="text-micro text-muted-ink">إجمالي التكلفة</div>
              <div className="mt-0.5 text-body font-bold text-ink tnum">{egpFromPiastres(totals.total)}</div>
            </div>
            <div className="px-2.5 py-2">
              <div className="text-micro text-muted-ink">اتجاب</div>
              <div className="mt-0.5 text-body font-bold text-ink tnum">{egpFromPiastres(totals.boughtTotal)}</div>
            </div>
            <div className="px-2.5 py-2">
              <div className="flex items-center gap-1 text-micro font-semibold text-brand">
                <Wallet className="h-2.5 w-2.5" />
                فاضل تجيب
              </div>
              <div className="mt-0.5 text-body font-bold text-brand tnum">
                {totals.remainingCount === 0 ? 'خلصت' : egpFromPiastres(totals.remainingTotal)}
              </div>
              <div className="mt-0.5 text-micro text-muted-ink tnum">
                {totals.remainingCount === 0
                  ? 'كل المكونات اتجابت'
                  : countLabel(totals.remainingCount, PART_FORMS)}
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="grid items-start gap-3 lg:grid-cols-2">
      {/* ── المهام ── */}
      <section className={blockCls}>
        <BlockHead
          icon={CheckCircle2}
          title="المهام"
          meta={progress.total > 0 ? `${arNum(progress.done)} من ${arNum(progress.total)}` : undefined}
        />

        {tasks.length > 0 && (
          <div className="flex items-center gap-2 px-3 pt-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-track">
              <i className="block h-full rounded-full bg-brand" style={{ width: `${progress.percent}%` }} />
            </div>
            <span className="text-micro font-semibold text-muted-ink tnum">{arNum(progress.percent)}٪</span>
          </div>
        )}

        {tasks.length === 0 ? (
          <p className="px-3 pb-2 pt-3 text-center text-body-sm text-sub">
            مفيش مهام لسه. قسّم المشروع لخطوات صغيرة وعلّم على اللي خلص.
          </p>
        ) : (
          <div className="mt-2">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} onToggle={() => toggleTask(task)} onRemove={() => removeTask(task.id)} />
            ))}
          </div>
        )}

        <div className="border-t border-hair bg-canvas/60 px-3 py-2">
          <div className="flex items-center gap-2">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void submitTask();
              }}
              placeholder="مهمة جديدة…"
              className={inputCls}
            />
            <button
              type="button"
              onClick={submitTask}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand text-brand-ink hover:opacity-90 cursor-pointer"
              aria-label="ضيف المهمة"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <input
            value={newTaskDue}
            onChange={(e) => setNewTaskDue(e.target.value)}
            inputMode="numeric"
            placeholder="ميعاد المهمة (اختياري) ٢٠/١/٢٠٢٧"
            className={`${inputCls} mt-2 tnum`}
          />
          {taskError && <p className="mt-1 text-label font-semibold text-rose-600 dark:text-rose-400">{taskError}</p>}
        </div>
      </section>

      {/* ── التفاصيل ── */}
      <section className={blockCls}>
        <BlockHead icon={ShoppingBag} title="التفاصيل" />
        <div className="space-y-2 p-3">
          <div>
            <label className={labelCls}>وصف المشروع</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="المشروع بيعمل إيه وبيتسلم إمتى…"
              className={`${inputCls} resize-y`}
            />
          </div>

          <div>
            <label className={labelCls}>ميعاد التسليم</label>
            <input
              value={dueInput}
              onChange={(e) => setDueInput(e.target.value)}
              inputMode="numeric"
              placeholder="١٥/١/٢٠٢٧"
              className={`${inputCls} tnum`}
            />
          </div>

          <div>
            <label className={labelCls}>ملاحظة</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="أي حاجة تحب تفتكرها عن المشروع…"
              className={`${inputCls} resize-y`}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={saveDetails}
              disabled={saveState === 'saving'}
              className="h-8 rounded-[10px] bg-brand px-3 text-label font-semibold text-brand-ink hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {saveState === 'saving' ? 'بيتحفظ…' : 'احفظ'}
            </button>
            {saveState === 'saved' && <span className="text-label font-semibold text-emerald-600 dark:text-emerald-400">اتحفظ</span>}
            {saveState === 'error' && (
              <span className="text-label font-semibold text-rose-600 dark:text-rose-400">راجع التاريخ وحاول تاني</span>
            )}
            <span className="ms-auto text-micro text-muted-ink">اتعمل {shortDate(project.created_at)}</span>
          </div>

          <div className="border-t border-hair pt-2">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-label text-sub">تمسح المشروع بكل مكوناته ومهامه؟</span>
                <button
                  type="button"
                  onClick={removeProject}
                  className="h-7 rounded-lg bg-rose-600 px-2.5 text-label font-semibold text-white cursor-pointer"
                >
                  امسح
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="h-7 rounded-lg border border-hair px-2.5 text-label font-semibold text-sub cursor-pointer"
                >
                  لا
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 text-label font-semibold text-muted-ink hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                امسح المشروع
              </button>
            )}
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
