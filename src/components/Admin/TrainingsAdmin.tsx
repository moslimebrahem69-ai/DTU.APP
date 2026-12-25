import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  DEPARTMENT_OPTIONS,
  KIND_LABELS,
  KIND_ORDER,
  YEAR_OPTIONS,
  departmentLabel,
  fullDate,
  timeOf,
  yearLabel,
  type Training,
  type TrainingKind,
} from '../../lib/trainings';

const inputClasses =
  'w-full bg-accent/20 border border-border/50 text-foreground text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/50';
const labelClasses =
  'flex items-center gap-1.5 text-xs font-bold text-muted-foreground mb-1.5 px-1';

interface FormState {
  title: string;
  description: string;
  kind: TrainingKind;
  starts_at: string;
  ends_at: string;
  location: string;
  application_url: string;
  deadline: string;
  academic_year: string;
  department: string;
}

const EMPTY_FORM: FormState = {
  title: '',
  description: '',
  kind: 'training',
  starts_at: '',
  ends_at: '',
  location: '',
  application_url: '',
  deadline: '',
  academic_year: 'all',
  department: 'all',
};

/* حقل التاريخ والوقت: المتصفح بيعرض datetime-local بصيغة الويندوز/النظام
   (mm/dd/yyyy في الإنجليزي) ومش بيتأثر بـ lang، فبنكتب التاريخ بنفس ترتيب
   اليوم/الشهر/السنة وبالأرقام اللي بنحسبها هنا. الأرقام العربية مقبولة. */

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

/** «٢٦/١٢/٢٠٢٦ ١٠:٠٠» → ISO. الساعة اختيارية وبتتحسب 00:00. */
export function parseArabicDateTime(value: string): { iso: string | null; error: string | null } {
  const raw = normalizeDigits(value).trim().replace(/[.,\-]/g, '/').replace(/\s+/g, ' ');
  if (!raw) return { iso: null, error: null };

  const m = raw.match(/^(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/);
  if (!m) return { iso: null, error: 'اكتب التاريخ كده: ٢٦/١٢/٢٠٢٦ ١٠:٠٠' };

  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const hour = m[4] ? Number(m[4]) : 0;
  const minute = m[5] ? Number(m[5]) : 0;

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    return { iso: null, error: 'التاريخ أو الساعة مش صح.' };
  }

  const d = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return { iso: null, error: 'اليوم ده مش موجود في الشهر.' };
  }

  return { iso: d.toISOString(), error: null };
}

/** ISO → «٢٦/١٢/٢٠٢٦ ١٠:٠٠» للتعديل. */
export function toArabicDateTimeInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function DateTimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div>
      <label className={labelClasses}>{label}</label>
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="٢٦/١٢/٢٠٢٦ ١٠:٠٠"
        className={`${inputClasses} tnum text-start`}
        dir="ltr"
      />
      <p className="mt-1 px-1 text-[11px] text-muted-foreground">
        يوم/شهر/سنة وساعة بصيغة ٢٤ ساعة. الأرقام العربية أو الإنجليزية مقبولة.
      </p>
    </div>
  );
}

export function TrainingsAdmin() {
  const [rows, setRows] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [missing, setMissing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('trainings')
      .select('*')
      .order('starts_at', { ascending: false });

    if (error) {
      const isMissing =
        error.code === 'PGRST205' ||
        error.code === '42P01' ||
        /does not exist|schema cache|relation .* not found/i.test(error.message);
      setMissing(isMissing);
      if (!isMissing) setMessage({ type: 'error', text: error.message });
      setRows([]);
    } else {
      setMissing(false);
      setRows((data as Training[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.starts_at) {
      setMessage({ type: 'error', text: 'العنوان وميعاد البداية مطلوبين.' });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const starts = parseArabicDateTime(form.starts_at);
      const ends = parseArabicDateTime(form.ends_at);
      const until = parseArabicDateTime(form.deadline);
      const badField = [
        ['ميعاد البداية', starts],
        ['ميعاد النهاية', ends],
        ['آخر ميعاد للتقديم', until],
      ].find(([, r]) => (r as { error: string | null }).error);
      if (badField) {
        setMessage({
          type: 'error',
          text: `${badField[0]}: ${(badField[1] as { error: string | null }).error}`,
        });
        return;
      }

      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        kind: form.kind,
        starts_at: starts.iso,
        ends_at: ends.iso,
        location: form.location.trim() || null,
        application_url: form.application_url.trim() || null,
        deadline: until.iso,
        academic_year: form.academic_year,
        department: form.department,
      };

      if (editingId) {
        const { error } = await supabase.from('trainings').update(payload).eq('id', editingId);
        if (error) throw error;
        setMessage({ type: 'success', text: 'تم حفظ التعديلات.' });
      } else {
        const { error } = await supabase.from('trainings').insert([{ ...payload, is_active: true }]);
        if (error) throw error;
        setMessage({ type: 'success', text: 'تم نشر التدريب وظهر للطلاب.' });
      }

      resetForm();
      await load();
    } catch (err: unknown) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'فشل الحفظ.',
      });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: Training) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description ?? '',
      kind: item.kind,
      starts_at: toArabicDateTimeInput(item.starts_at),
      ends_at: toArabicDateTimeInput(item.ends_at),
      location: item.location ?? '',
      application_url: item.application_url ?? '',
      deadline: toArabicDateTimeInput(item.deadline),
      academic_year: item.academic_year,
      department: item.department,
    });
    setMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleActive = async (item: Training) => {
    try {
      const { error } = await supabase
        .from('trainings')
        .update({ is_active: !item.is_active })
        .eq('id', item.id);
      if (error) throw error;
      setRows((prev) => prev.map((r) => (r.id === item.id ? { ...r, is_active: !r.is_active } : r)));
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'تعذر تغيير الحالة.' });
    }
  };

  const remove = async (item: Training) => {
    try {
      const { error } = await supabase.from('trainings').delete().eq('id', item.id);
      if (error) throw error;
      setRows((prev) => prev.filter((r) => r.id !== item.id));
      if (editingId === item.id) resetForm();
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'تعذر الحذف.' });
    }
  };

  const counts = useMemo(() => {
    const active = rows.filter((r) => r.is_active).length;
    return { active, total: rows.length };
  }, [rows]);

  if (missing) {
    return (
      <div className="bg-card rounded-3xl border border-border/50 p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-black text-base">جدول التدريبات مش موجود في Supabase</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          نفّذ سكربت <span className="font-mono">docs/sql/trainings.sql</span> مرة واحدة من SQL Editor في
          مشروع Supabase، وبعدها الصفحة دي هتشتغل عادي من غير أي تعديل في الكود.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-xl flex items-center gap-2 font-bold text-sm ${
            message.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'bg-destructive/10 text-destructive'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </motion.div>
      )}

      {/* نموذج الإنشاء/التعديل */}
      <form
        onSubmit={handleSubmit}
        className="bg-card rounded-3xl border border-border/50 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-black text-base flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" />
            {editingId ? 'تعديل تدريب أو إيفنت' : 'تدريب أو إيفنت جديد'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-muted-foreground hover:text-foreground"
            >
              إلغاء التعديل
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className={labelClasses}>العنوان</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="مثال: تدريب صيفي في شركة Siemens للطاقة"
              className={inputClasses}
            />
          </div>
          <div>
            <label className={labelClasses}>النوع</label>
            <select
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value as TrainingKind })}
              className={inputClasses}
            >
              {KIND_ORDER.map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClasses}>الوصف (اختياري)</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            placeholder="سطرين عن التدريب: لمين، وبيتضمن إيه."
            className={inputClasses}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DateTimeField
            label="ميعاد البداية"
            value={form.starts_at}
            onChange={(next) => setForm({ ...form, starts_at: next })}
          />
          <DateTimeField
            label="ميعاد النهاية (اختياري)"
            value={form.ends_at}
            onChange={(next) => setForm({ ...form, ends_at: next })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClasses}>المكان (اختياري)</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="مثال: مبنى الكلية - قاعة 3"
              className={inputClasses}
            />
          </div>
          <DateTimeField
            label="آخر ميعاد للتقديم (اختياري)"
            value={form.deadline}
            onChange={(next) => setForm({ ...form, deadline: next })}
          />
        </div>

        <div>
          <label className={labelClasses}>لينك التقديم (اختياري)</label>
          <input
            type="url"
            value={form.application_url}
            onChange={(e) => setForm({ ...form, application_url: e.target.value })}
            placeholder="https://forms.gle/..."
            className={inputClasses}
            dir="ltr"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClasses}>الفرقة</label>
            <select
              value={form.academic_year}
              onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
              className={inputClasses}
            >
              {YEAR_OPTIONS.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClasses}>القسم</label>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className={inputClasses}
            >
              {DEPARTMENT_OPTIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {editingId ? 'حفظ التعديلات' : 'نشر التدريب للطلاب'}
        </button>
      </form>

      {/* السجل */}
      <div className="bg-card rounded-3xl border border-border/50 p-5 sm:p-6 space-y-4">
        <h3 className="font-black text-base">
          سجل التدريبات والإيفنتس ({counts.active} ظاهر من {counts.total})
        </h3>

        {loading ? (
          <div className="py-8 flex justify-center text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            لا يوجد تدريبات أو إيفنتس مسجلة حتى الآن.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                  item.is_active
                    ? 'bg-accent/15 border-border/60'
                    : 'bg-muted/20 border-border/30 opacity-65'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                        item.is_active
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {item.is_active ? 'ظاهر للطلاب' : 'مخفي'}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                      {KIND_LABELS[item.kind]}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">
                      • {yearLabel(item.academic_year)} · {departmentLabel(item.department)}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm sm:text-base">{item.title}</h4>
                  <p className="text-xs text-muted-foreground">
                    {fullDate(item.starts_at)} · {timeOf(item.starts_at)}
                    {item.ends_at ? ` — ${timeOf(item.ends_at)}` : ''}
                    {item.location ? ` · ${item.location}` : ''}
                  </p>
                  {item.application_url && (
                    <a
                      href={item.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-bold text-primary hover:underline"
                      dir="ltr"
                    >
                      {item.application_url}
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleActive(item)}
                    className="px-3 py-2 rounded-xl text-xs font-bold border border-border/60 hover:bg-accent/40"
                  >
                    {item.is_active ? 'إخفاء' : 'تفعيل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="px-3 py-2 rounded-xl text-xs font-bold border border-border/60 hover:bg-accent/40 flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" /> تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    className="px-3 py-2 rounded-xl text-xs font-bold border border-destructive/40 text-destructive hover:bg-destructive/10 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
