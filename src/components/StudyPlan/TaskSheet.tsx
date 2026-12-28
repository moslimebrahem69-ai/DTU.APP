import { useEffect, useRef, useState } from 'react';
import { X, Check, Trash2, CalendarDays } from 'lucide-react';
import {
  KIND_LABEL,
  KIND_ORDER,
  addDays,
  dayKey,
  dayLabel,
  type DraftTask,
  type PlanTask,
  type Subject,
  type TaskKind,
} from '../../lib/studyPlan';

interface TaskSheetProps {
  /** اليوم الافتراضي للمهمة الجديدة */
  date: string;
  /** موجود = تعديل، مش موجود = إضافة */
  task?: PlanTask | null;
  subjects: Subject[];
  onSave: (draft: DraftTask) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const MINUTES = [15, 30, 45, 60, 90];

export function TaskSheet({ date, task, subjects, onSave, onDelete, onClose }: TaskSheetProps) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [courseId, setCourseId] = useState(task?.courseId ?? '');
  const [kind, setKind] = useState<TaskKind>(task?.kind ?? 'review');
  const [minutes, setMinutes] = useState(task?.minutes ?? 45);
  const [day, setDay] = useState(task?.date ?? date);
  const inputRef = useRef<HTMLInputElement>(null);
  const today = dayKey();

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 120);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const submit = () => {
    const clean = title.trim();
    if (!clean) return;
    onSave({ title: clean, courseId, kind, minutes, date: day });
  };

  const chip = (active: boolean) =>
    `h-8 shrink-0 rounded-lg border px-2.5 text-label font-semibold transition-colors cursor-pointer ${
      active
      ? 'border-brand bg-brand text-white dark:text-brand-ink'
      : 'border-hair bg-background text-sub'
    }`;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="إغلاق"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#0F1115]/50"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={task ? 'تعديل المهمة' : 'مهمة جديدة'}
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-hair bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:rounded-2xl sm:pb-4"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-title font-bold text-ink">{task ? 'تعديل المهمة' : 'مهمة جديدة'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="grid h-8 w-8 place-items-center rounded-lg border border-hair bg-background text-sub cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="space-y-3.5"
        >
          <div>
            <label htmlFor="task-title" className="mb-1 block text-micro font-semibold text-muted-ink">
              المهمة
            </label>
            <input
              id="task-title"
              ref={inputRef}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              placeholder="مثال: حل شيت PLC المحاضرة 4"
              className="h-11 w-full rounded-xl border border-hair bg-background px-3 text-body text-ink placeholder:text-muted-ink focus:border-brand focus:outline-none"
            />
          </div>

          {subjects.length > 0 && (
            <div>
              <span className="mb-1 block text-micro font-semibold text-muted-ink">المادة</span>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setCourseId('')} className={chip(courseId === '')}>
                  عامة
                </button>
                {subjects.map((subject) => (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => setCourseId(subject.id)}
                    className={chip(courseId === subject.id)}
                  >
                    {subject.short}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="mb-1 block text-micro font-semibold text-muted-ink">نوع الشغل</span>
            <div className="flex flex-wrap gap-1.5">
              {KIND_ORDER.map((option) => (
                <button key={option} type="button" onClick={() => setKind(option)} className={chip(kind === option)}>
                  {KIND_LABEL[option]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1 block text-micro font-semibold text-muted-ink">الوقت المتوقع</span>
            <div className="flex flex-wrap gap-1.5">
              {MINUTES.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMinutes(option)}
                  className={`${chip(minutes === option)} tnum`}
                >
                  {option.toLocaleString('ar-EG')} د
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1 block text-micro font-semibold text-muted-ink">اليوم</span>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setDay(today)} className={chip(day === today)}>
                النهاردة
              </button>
              <button
                type="button"
                onClick={() => setDay(addDays(today, 1))}
                className={chip(day === addDays(today, 1))}
              >
                بكرة
              </button>
              <div className="relative ms-auto flex h-8 items-center gap-1.5 rounded-lg border border-hair bg-background px-2 text-label font-semibold text-sub">
                <CalendarDays className="h-3.5 w-3.5" />
                <span className="tnum">{dayLabel(day)}</span>
                <input
                  type="date"
                  value={day}
                  onChange={(event) => event.target.value && setDay(event.target.value)}
                  aria-label="تاريخ المهمة"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-body font-semibold text-white disabled:opacity-40 dark:text-brand-ink cursor-pointer"
            >
              <Check className="h-4 w-4" />
              {task ? 'حفظ التعديل' : 'أضف المهمة'}
            </button>
            {task && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                aria-label="حذف المهمة"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-hair bg-background text-destructive cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
