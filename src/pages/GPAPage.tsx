import { useEffect, useMemo, useState } from 'react';
import { Calculator, Plus, Trash2, RotateCcw, Settings2, Info } from 'lucide-react';

interface Course { id: string; name: string; credits: string; grade: string; }
interface PrevRecord { gpa: string; credits: string; }

// ملاحظة: لم نجد جدول تقديرات منشور رسميا لجامعة الدلتا التكنولوجية على الموقع الرسمي.
// الجدول الافتراضي هنا هو الجدول الشائع في الجامعات المصرية بنظام الساعات المعتمدة، وقابل للتعديل من الصفحة.
const DEFAULT_SCALE: Record<string, number> = {
  'A+': 4.0, A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7,
  'C+': 2.3, C: 2.0, 'C-': 1.7, 'D+': 1.3, D: 1.0, F: 0,
};
const GRADES = Object.keys(DEFAULT_SCALE);
const KEY = 'dtu-gpa-v1';
const uid = () => Math.random().toString(36).slice(2, 9);
const newCourse = (): Course => ({ id: uid(), name: '', credits: '3', grade: 'A' });

function loadState() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}

export function GPAPage() {
  const saved = useMemo(loadState, []);
  const [courses, setCourses] = useState<Course[]>(saved?.courses?.length ? saved.courses : [newCourse(), newCourse(), newCourse()]);
  const [scale, setScale] = useState<Record<string, number>>(saved?.scale || DEFAULT_SCALE);
  const [prev, setPrev] = useState<PrevRecord>(saved?.prev || { gpa: '', credits: '' });
  const [showScale, setShowScale] = useState(false);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ courses, scale, prev }));
  }, [courses, scale, prev]);

  const update = (id: string, patch: Partial<Course>) =>
    setCourses((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const { semGpa, semCredits, cumGpa, cumCredits } = useMemo(() => {
    let pts = 0, cr = 0;
    for (const c of courses) {
      const h = parseFloat(c.credits);
      if (!isFinite(h) || h <= 0) continue;
      pts += h * (scale[c.grade] ?? 0);
      cr += h;
    }
    const pg = parseFloat(prev.gpa), pc = parseFloat(prev.credits);
    const hasPrev = isFinite(pg) && isFinite(pc) && pc > 0;
    const totalCr = cr + (hasPrev ? pc : 0);
    const totalPts = pts + (hasPrev ? pg * pc : 0);
    return {
      semGpa: cr > 0 ? pts / cr : null,
      semCredits: cr,
      cumGpa: totalCr > 0 && hasPrev ? totalPts / totalCr : null,
      cumCredits: totalCr,
    };
  }, [courses, scale, prev]);

  const fmt = (n: number | null) => (n === null ? '—' : n.toFixed(2));
  const field = 'min-h-[44px] rounded-xl border border-border bg-background px-3 text-sm text-foreground';

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-24" dir="rtl">
      <div className="flex items-center gap-3 rounded-3xl border border-border/70 bg-card p-4 shadow-sm">
        <div className="rounded-2xl bg-primary/10 p-3 text-primary"><Calculator className="h-7 w-7" /></div>
        <div>
          <h1 className="text-lg sm:text-2xl font-black text-foreground">حاسبة المعدل التراكمي</h1>
          <p className="text-xs text-muted-foreground">ضيف موادك بالساعات والتقدير وشوف معدل الترم والتراكمي</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-gradient-to-br from-primary to-indigo-600 p-4 text-white shadow-lg">
          <div className="text-xs text-white/80">معدل الترم</div>
          <div className="text-4xl font-black" data-testid="sem-gpa">{fmt(semGpa)}</div>
          <div className="text-xs text-white/80">{semCredits} ساعة معتمدة</div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">المعدل التراكمي</div>
          <div className="text-4xl font-black text-foreground" data-testid="cum-gpa">{fmt(cumGpa)}</div>
          <div className="text-xs text-muted-foreground">{cumGpa === null ? 'أدخل معدلك وساعاتك السابقة تحت' : `${cumCredits} ساعة معتمدة`}</div>
        </div>
      </div>

      <div className="space-y-2 rounded-3xl border border-border/70 bg-card p-3 sm:p-4">
        <div className="grid grid-cols-[1fr_4.5rem_5rem_2.75rem] gap-2 px-1 text-[11px] font-bold text-muted-foreground">
          <span>المادة</span><span>الساعات</span><span>التقدير</span><span />
        </div>
        {courses.map((c, i) => (
          <div key={c.id} className="grid grid-cols-[1fr_4.5rem_5rem_2.75rem] gap-2">
            <input value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} placeholder={`مادة ${i + 1}`} aria-label={`اسم المادة ${i + 1}`} className={`${field} min-w-0`} />
            <input value={c.credits} onChange={(e) => update(c.id, { credits: e.target.value })} inputMode="decimal" aria-label="الساعات المعتمدة" className={`${field} min-w-0 text-center`} />
            <select value={c.grade} onChange={(e) => update(c.id, { grade: e.target.value })} aria-label="التقدير" className={`${field} min-w-0 px-1`} dir="ltr">
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <button type="button" onClick={() => setCourses((cs) => cs.filter((x) => x.id !== c.id))} aria-label="احذف المادة" className="flex min-h-[44px] items-center justify-center rounded-xl bg-muted/50 text-muted-foreground hover:text-destructive cursor-pointer"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={() => setCourses((cs) => [...cs, newCourse()])} className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground cursor-pointer"><Plus className="h-4 w-4" />أضف مادة</button>
          <button type="button" onClick={() => setCourses([newCourse(), newCourse(), newCourse()])} className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-muted/60 px-3 text-sm text-foreground cursor-pointer"><RotateCcw className="h-4 w-4" />مسح</button>
        </div>
      </div>

      <div className="space-y-2 rounded-3xl border border-border/70 bg-card p-3 sm:p-4">
        <div className="text-sm font-bold text-foreground">لحساب التراكمي (اختياري)</div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1 text-[11px] text-muted-foreground">معدلك التراكمي قبل الترم ده
            <input value={prev.gpa} onChange={(e) => setPrev({ ...prev, gpa: e.target.value })} inputMode="decimal" placeholder="مثلا 3.2" className={`${field} w-full`} />
          </label>
          <label className="space-y-1 text-[11px] text-muted-foreground">الساعات اللي خلصتها قبله
            <input value={prev.credits} onChange={(e) => setPrev({ ...prev, credits: e.target.value })} inputMode="decimal" placeholder="مثلا 60" className={`${field} w-full`} />
          </label>
        </div>
      </div>

      <div className="rounded-3xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-foreground flex gap-2">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-300" />
        <p>جدول النقاط هنا هو الجدول الشائع في الجامعات المصرية بنظام الساعات المعتمدة، <b>مش جدول رسمي مؤكد من جامعة الدلتا التكنولوجية</b>. راجع لائحة كليتك، ولو مختلفة عدّل النقاط بنفسك من الزرار اللي تحت.</p>
      </div>

      <div className="rounded-3xl border border-border/70 bg-card p-3 sm:p-4">
        <button type="button" onClick={() => setShowScale((s) => !s)} className="flex min-h-[44px] w-full items-center justify-between text-sm font-bold text-foreground cursor-pointer">
          <span className="flex items-center gap-2"><Settings2 className="h-4 w-4" />تعديل جدول النقاط</span>
          <span className="text-xs text-muted-foreground">{showScale ? 'إخفاء' : 'عرض'}</span>
        </button>
        {showScale && (
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-3 gap-2" dir="ltr">
              {GRADES.map((g) => (
                <label key={g} className="flex items-center gap-2 text-sm text-foreground">
                  <span className="w-8 font-bold">{g}</span>
                  <input value={String(scale[g])} inputMode="decimal" onChange={(e) => { const v = parseFloat(e.target.value); setScale({ ...scale, [g]: isFinite(v) ? v : 0 }); }} className={`${field} w-full min-w-0 px-2 text-center`} />
                </label>
              ))}
            </div>
            <button type="button" onClick={() => setScale(DEFAULT_SCALE)} className="min-h-[44px] rounded-xl bg-muted/60 px-3 text-sm text-foreground cursor-pointer">رجّع الجدول الافتراضي</button>
          </div>
        )}
      </div>
    </div>
  );
}
