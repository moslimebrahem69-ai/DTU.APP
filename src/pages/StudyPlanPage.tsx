import { toLatinDigits } from '../lib/numbers';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronLeft,
  Flame,
  LayoutTemplate,
  ListChecks,
  Minus,
  Plus,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { findDept, findYear } from '../lib/studentProfile';
import { TaskSheet } from '../components/StudyPlan/TaskSheet';
import {
  KIND_LABEL,
  addDays,
  bestStreakOf,
  dayKey,
  dayLabel,
  dayName,
  dayNumber,
  daysBetween,
  examPrepDrafts,
  examWeekDrafts,
  loadPlan,
  makeTask,
  minutesOf,
  normalWeekDrafts,
  monthName,
  savePlan,
  streakOf,
  subjectsFor,
  tasksOn,
  upcomingExams,
  weekDays,
  weekRangeLabel,
  dayNumberAr,
  type DraftTask,
  type PlanState,
  type PlanTask,
  type UpcomingExam,
} from '../lib/studyPlan';

/** أرقام عربية زي باقي التطبيق. */
const ar = (n: number) => n.toLocaleString('ar-EG');

type Tab = 'day' | 'week' | 'progress';

/** في الوضع الليلي البراند فاتح، فالنص اللي فوقه بيبقى غامق زي --brand-ink. */
const ON_BRAND = 'text-white dark:text-brand-ink';
const ON_BRAND_SOFT = 'text-white/80 dark:text-brand-ink/70';
const DOT_ON_BRAND = 'bg-white dark:bg-brand-ink';
const DOT_ON_BRAND_SOFT = 'bg-white/40 dark:bg-brand-ink/40';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'day', label: 'النهاردة' },
  { id: 'week', label: 'الأسبوع' },
  { id: 'progress', label: 'تقدّمي' },
];


interface SheetState {
  key: number;
  task?: PlanTask;
  date: string;
}

export function StudyPlanPage() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();

  const [plan, setPlan] = useState<PlanState>(() => loadPlan());
  const [tab, setTab] = useState<Tab>('day');
  const [selectedDay, setSelectedDay] = useState<string>(() => dayKey());
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [notice, setNotice] = useState<{ text: string; undo?: PlanTask[] } | null>(null);

  useEffect(() => {
    savePlan(plan);
  }, [plan]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  const today = dayKey();
  const subjects = useMemo(() => subjectsFor(profile?.yearId, profile?.deptId), [profile?.yearId, profile?.deptId]);
  const exams = useMemo(
    () => upcomingExams(profile?.yearId, profile?.deptId, subjects, today),
    [profile?.yearId, profile?.deptId, subjects, today]
  );
  const nextExam = exams[0] ?? null;

  const days = useMemo(() => weekDays(today), [today]);
  const todayTasks = useMemo(() => tasksOn(plan.tasks, today), [plan.tasks, today]);
  const selectedTasks = useMemo(() => tasksOn(plan.tasks, selectedDay), [plan.tasks, selectedDay]);
  const overdue = useMemo(
    () =>
      plan.tasks
        .filter((task) => !task.done && daysBetween(task.date, today) < 0)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [plan.tasks, today]
  );

  const weekTasks = useMemo(() => {
    const set = new Set(days);
    return plan.tasks.filter((task) => set.has(task.date));
  }, [plan.tasks, days]);

  const doneToday = todayTasks.filter((task) => task.done).length;
  const plannedToday = minutesOf(todayTasks);
  const doneMinutesToday = minutesOf(todayTasks.filter((task) => task.done));
  const dailyGoal = Math.max(plan.dailyTarget, todayTasks.length);
  const todayPercent = dailyGoal === 0 ? 0 : Math.round((doneToday / dailyGoal) * 100);

  const weekDone = weekTasks.filter((task) => task.done).length;
  const weekMinutes = minutesOf(weekTasks);
  const streak = streakOf(plan.tasks, today);
  const bestStreak = bestStreakOf(plan.tasks);

  const subjectName = (courseId: string) => {
    if (!courseId) return 'عامة';
    return subjects.find((subject) => subject.id === courseId)?.short ?? 'مادة';
  };

  const profileLine = (() => {
    const year = findYear(profile?.yearId);
    const dept = findDept(profile?.yearId, profile?.deptId);
    return [year?.name, dept?.name].filter(Boolean).join(' · ');
  })();

  /* ── الحركات ─────────────────────────────────────────────────── */

  const commit = (next: PlanTask[], text: string, undoable = true) => {
    setPlan((prev) => ({ ...prev, tasks: next }));
    setNotice({ text, undo: undoable ? plan.tasks : undefined });
  };

  const openNew = (date: string) => setSheet({ key: Date.now(), date });
  const openEdit = (task: PlanTask) => setSheet({ key: Date.now(), task, date: task.date });

  const saveTask = (draft: DraftTask) => {
    if (sheet?.task) {
      const id = sheet.task.id;
      commit(
        plan.tasks.map((task) => (task.id === id ? { ...task, ...draft } : task)),
        'اتحفظ التعديل'
      );
    } else {
      commit([...plan.tasks, makeTask(draft)], 'اتضافت المهمة');
    }
    setSheet(null);
  };

  const deleteTask = (id: string) => {
    commit(
      plan.tasks.filter((task) => task.id !== id),
      'اتحذفت المهمة'
    );
    setSheet(null);
  };

  const toggleTask = (id: string) => {
    const next = plan.tasks.map((task) =>
      task.id === id
        ? { ...task, done: !task.done, doneAt: task.done ? undefined : dayKey() }
        : task
    );
    setPlan((prev) => ({ ...prev, tasks: next }));
  };

  const moveTask = (id: string, date: string) => {
    const next = plan.tasks.map((task) =>
      task.id === id ? { ...task, date, moved: (task.moved ?? 0) + 1 } : task
    );
    commit(next, `اتنقلت لـ${dayLabel(date)}`);
  };

  const moveAllOverdue = () => {
    const ids = new Set(overdue.map((task) => task.id));
    commit(
      plan.tasks.map((task) =>
        ids.has(task.id) ? { ...task, date: today, moved: (task.moved ?? 0) + 1 } : task
      ),
      `اتنقل ${overdue.length} مهام على النهاردة`
    );
  };

  const applyDrafts = (drafts: DraftTask[], message: string) => {
    if (drafts.length === 0) {
      setNotice({ text: 'الخطة دي موجودة عندك بالفعل' });
      return;
    }
    commit([...plan.tasks, ...drafts.map((draft) => makeTask(draft))], message);
    setTab('week');
  };

  const applyNormalWeek = () => {
    const drafts = normalWeekDrafts(subjects, profile?.section ?? 1, today, plan.tasks, today);
    applyDrafts(drafts, `اتضاف ${drafts.length} مهام لخطة الأسبوع`);
  };

  const applyExamWeek = () => {
    const drafts = examWeekDrafts(exams, subjects, plan.tasks, today);
    applyDrafts(drafts, `اتضاف ${drafts.length} مهام مراجعة`);
  };

  const applyExamPrep = (exam: UpcomingExam) => {
    const drafts = examPrepDrafts(exam, subjects, plan.tasks, today);
    applyDrafts(drafts, `خطة استعداد ${ar(exam.daysLeft)} يوم اتظبطت`);
    setTab('day');
  };

  const bumpTarget = (key: 'dailyTarget' | 'weeklyTarget', delta: number) => {
    setPlan((prev) => {
      const value = Math.min(key === 'dailyTarget' ? 12 : 60, Math.max(key === 'dailyTarget' ? 1 : 3, prev[key] + delta));
      return { ...prev, [key]: value };
    });
  };

  const isEmpty = plan.tasks.length === 0;

  const normalCount = useMemo(
    () => normalWeekDrafts(subjects, profile?.section ?? 1, today, plan.tasks, today).length,
    [subjects, profile?.section, today, plan.tasks]
  );
  const examWeekCount = useMemo(
    () => examWeekDrafts(exams, subjects, plan.tasks, today).length,
    [exams, subjects, plan.tasks, today]
  );
  const examPrepCount = useMemo(
    () => (nextExam ? examPrepDrafts(nextExam, subjects, plan.tasks, today).length : 0),
    [nextExam, subjects, plan.tasks, today]
  );

  return (
    <div className="mx-auto max-w-3xl space-y-2.5 pb-10 lg:max-w-4xl">
      {/* ── الترويسة ─────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-2 pt-1">
        <div className="min-w-0">
          <h1 className="text-head font-bold text-ink">خطط المذاكرة</h1>
          <p className="mt-0.5 truncate text-label text-muted-ink">
            {profileLine ? `${profileLine} · ` : ''}
            أسبوع {weekRangeLabel(today)}
          </p>
        </div>
        {streak > 0 && (
          <span className="flex h-8 shrink-0 items-center gap-1 rounded-full border border-hair bg-card px-2.5 text-label font-semibold text-ink">
            <Flame className="h-3.5 w-3.5 text-brand" />
            <span className="tnum">{ar(streak)}</span>
            <span className="text-muted-ink">{streak === 1 ? 'يوم' : 'أيام'}</span>
          </span>
        )}
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-brand-hair bg-brand-tint px-3 py-2">
          <Check className="h-3.5 w-3.5 shrink-0 text-brand" />
          <span className="min-w-0 flex-1 text-label font-medium text-ink">{notice.text}</span>
          {notice.undo && (
            <button
              type="button"
              onClick={() => {
                const previous = notice.undo as PlanTask[];
                setPlan((prev) => ({ ...prev, tasks: previous }));
                setNotice(null);
              }}
              className="shrink-0 text-micro font-bold text-brand cursor-pointer"
            >
              تراجع
            </button>
          )}
        </div>
      )}

      {!isEmpty && (
        <>
          {/* ── التبويبات ──────────────────────────────────────────── */}
          <div className="flex gap-0.5 rounded-xl border border-hair bg-card p-0.5">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-8 flex-1 rounded-lg text-label font-semibold transition-colors cursor-pointer ${
                  tab === item.id ? `bg-brand ${ON_BRAND}` : 'text-muted-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* ── شريط الأسبوع ───────────────────────────────────────── */}
          {tab !== 'progress' && (
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const dayTasks = tasksOn(plan.tasks, day);
                const active = day === selectedDay;
                const isToday = day === today;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      setSelectedDay(day);
                      setTab('day');
                    }}
                    className={`flex flex-col items-center gap-1 rounded-xl border py-1.5 transition-colors cursor-pointer ${
                      active ? 'border-brand bg-brand' : 'border-hair bg-card'
                    }`}
                  >
                    <span className={`text-[10px] font-medium ${active ? ON_BRAND_SOFT : 'text-muted-ink'}`}>
                      {dayName(day, true)}
                    </span>
                    <span
                      className={`text-body font-bold leading-none tnum ${
                        active ? ON_BRAND : isToday ? 'text-brand' : 'text-ink'
                      }`}
                    >
                      {dayNumberAr(day)}
                    </span>
                    <span className="flex h-1.5 items-center gap-[3px]">
                      {dayTasks.length === 0 ? (
                        <i className={`h-1 w-1 rounded-full ${active ? DOT_ON_BRAND_SOFT : 'bg-track'}`} />
                      ) : (
                        Array.from({ length: Math.min(3, dayTasks.length) }).map((_, index) => (
                          <i
                            key={index}
                            className={`h-1 w-1 rounded-full ${
                              active ? DOT_ON_BRAND : dayTasks.every((task) => task.done) ? 'bg-brand' : 'bg-brand/40'
                            }`}
                          />
                        ))
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {isEmpty ? (
        <>
          <EmptyState onAdd={() => openNew(today)} />

          {/* قوالب جاهزة من نفس اللي في الكود، بتقول كام مهمة هتضيف */}
          <section>
            <div className="mb-1.5 flex items-center justify-between px-0.5">
              <span className="text-label font-semibold text-ink">أو ابدأ من قالب جاهز</span>
              <span className="text-[10px] text-muted-ink">بيتحسب من موادك وامتحاناتك</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 md:gap-3">
              <TemplateCard
                title="أسبوع عادي"
                note="مهام من جدول محاضراتك"
                count={normalCount}
                icon={<LayoutTemplate className="h-3.5 w-3.5" />}
                onClick={applyNormalWeek}
              />
              <TemplateCard
                title="أسبوع امتحانات"
                note="مراجعة قبل الامتحانات"
                count={examWeekCount}
                icon={<ListChecks className="h-3.5 w-3.5" />}
                onClick={applyExamWeek}
              />
              <TemplateCard
                title="استعداد لامتحان"
                note={nextExam ? nextExam.course : 'مفيش امتحان قريب'}
                count={examPrepCount}
                icon={<Target className="h-3.5 w-3.5" />}
                onClick={() => nextExam && applyExamPrep(nextExam)}
              />
            </div>
          </section>

          <WeekStrip days={days} exams={exams} today={today} />

          {nextExam && <ExamCard exam={nextExam} onPrep={() => applyExamPrep(nextExam)} />}

          {exams.length > 1 && (
            <section className="overflow-hidden rounded-2xl border border-hair bg-card">
              <div className="border-b border-hair px-3 py-2 text-label font-semibold text-ink">
                الامتحانات اللي بعدها
              </div>
              {exams.slice(1).map((exam) => (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => applyExamPrep(exam)}
                  className="flex w-full items-center gap-2 border-b border-hair px-3 py-2 text-start last:border-b-0 cursor-pointer"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-label font-semibold text-ink">{exam.course}</span>
                    <span className="block text-[10px] text-muted-ink">
                      {dayName(exam.date)} {dayNumberAr(exam.date)} {monthName(exam.date)}
                      {exam.start ? ` · ${examTimeLabel(exam)}` : ''}
                    </span>
                  </span>
                  <span className="shrink-0 text-center">
                    <span className="block text-body font-bold leading-none text-brand tnum">{ar(exam.daysLeft)}</span>
                    <span className="block text-[9px] text-muted-ink">يوم</span>
                  </span>
                  <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-muted-ink" />
                </button>
              ))}
            </section>
          )}
        </>
      ) : tab === 'day' ? (
        <>
          <div className={nextExam ? 'grid gap-2.5 lg:grid-cols-[1.1fr_1fr]' : ''}>
            {/* ── كارت النهاردة ─────────────────────────────────── */}
            <section className="rounded-2xl border border-hair bg-card p-3.5">
              <div className="flex items-center gap-3.5">
                <Ring percent={todayPercent} />
                <div className="min-w-0 flex-1">
                  <div className="text-micro text-muted-ink">
                    {dayName(today)} {dayNumberAr(today)} {monthName(today)}
                  </div>
                  <div className="mt-0.5 text-title font-bold text-ink">
                    {todayTasks.length === 0 ? (
                      'مفيش مهام للنهاردة'
                    ) : (
                      <>
                        خلصت <span className="tnum">{ar(doneToday)}</span> من{' '}
                        <span className="tnum">{ar(todayTasks.length)}</span> مهام
                      </>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-micro text-muted-ink">
                    {todayTasks.length === 0 ? (
                      <span>ضيف مهمة واحدة وابدأ</span>
                    ) : (
                      <>
                        <span className="tnum">{ar(plannedToday)} دقيقة مخططة</span>
                        <span aria-hidden>·</span>
                        <span className="tnum">{ar(doneMinutesToday)} دقيقة خلصت</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => openNew(today)}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand text-body-sm font-semibold cursor-pointer ${ON_BRAND}`}
                >
                  <Plus className="h-4 w-4" />
                  أضف مهمة
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/timer')}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-hair bg-background text-body-sm font-semibold text-ink cursor-pointer"
                >
                  <Timer className="h-4 w-4 text-sub" />
                  جلسة تركيز
                </button>
              </div>
            </section>

            {/* ── أقرب امتحان ───────────────────────────────────── */}
            {nextExam && <ExamCard exam={nextExam} onPrep={() => applyExamPrep(nextExam)} />}
          </div>

          {/* ── المتأخر ─────────────────────────────────────────── */}
          {overdue.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-hair bg-card">
              <div className="flex items-center justify-between gap-2 border-b border-hair px-3 py-2.5">
                <span className="flex items-center gap-1.5 text-label font-semibold text-ink">
                  <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                  متأخر
                  <span className="tnum text-muted-ink">({ar(overdue.length)})</span>
                </span>
                <button
                  type="button"
                  onClick={moveAllOverdue}
                  className="text-micro font-bold text-brand cursor-pointer"
                >
                  انقل الكل للنهاردة
                </button>
              </div>
              {overdue.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-2.5 border-t border-hair px-3 py-2.5 first:border-t-0"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label="اتعملت"
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-hair bg-background cursor-pointer"
                  />
                  <button type="button" onClick={() => openEdit(task)} className="min-w-0 flex-1 text-start cursor-pointer">
                    <div className="truncate text-body font-semibold text-ink">{task.title}</div>
                    <div className="mt-0.5 text-micro text-destructive">
                      كان ميعادها {dayLabel(task.date, today)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTask(task.id, today)}
                    className="shrink-0 rounded-lg border border-hair bg-background px-2 py-1 text-micro font-bold text-brand cursor-pointer"
                  >
                    انقل
                  </button>
                </div>
              ))}
            </section>
          )}

          {/* ── مهام اليوم المختار ─────────────────────────────── */}
          <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="overflow-hidden rounded-2xl border border-hair bg-card">
            <div className="flex items-center justify-between gap-2 border-b border-hair px-3 py-2.5">
              <div className="min-w-0">
                <div className="text-label font-semibold text-ink">
                  {dayLabel(selectedDay, today)}
                  <span className="ms-1.5 font-normal text-muted-ink tnum">
                    {dayNumberAr(selectedDay)} {monthName(selectedDay)}
                  </span>
                </div>
                <div className="mt-0.5 text-micro text-muted-ink">
                  {selectedTasks.length === 0
                    ? 'مفيش مهام'
                    : `${ar(selectedTasks.length)} مهام · ${ar(minutesOf(selectedTasks))} دقيقة`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => openNew(selectedDay)}
                aria-label="أضف مهمة"
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand cursor-pointer ${ON_BRAND}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {selectedTasks.length === 0 ? (
              <div className="px-3 py-6 text-center">
                <CalendarDays className="mx-auto h-6 w-6 text-[#B3B8C4]" />
                <p className="mt-1.5 text-body-sm text-sub">اليوم ده فاضي. ضيف مهمة وابدأ.</p>
              </div>
            ) : (
              selectedTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  subject={subjectName(task.courseId)}
                  onToggle={() => toggleTask(task.id)}
                  onOpen={() => openEdit(task)}
                />
              ))
            )}
          </section>

          <TemplatesCard
            hasSubjects={subjects.length > 0}
            hasExamWeek={exams.some((exam) => exam.daysLeft <= 7)}
            onNormalWeek={applyNormalWeek}
            onExamWeek={applyExamWeek}
          />
          </div>
        </>
      ) : tab === 'week' ? (
        <>
          <WeeklyTargetCard
            done={weekDone}
            planned={weekTasks.length}
            minutes={weekMinutes}
            target={plan.weeklyTarget}
            onBump={(delta) => bumpTarget('weeklyTarget', delta)}
          />

          <div className="grid gap-2.5 lg:grid-cols-2">
            {days.map((day) => {
              const dayTasks = tasksOn(plan.tasks, day);
              const done = dayTasks.filter((task) => task.done).length;
              const isToday = day === today;
              const past = daysBetween(day, today) < 0;
              return (
                <section
                  key={day}
                  className={`overflow-hidden rounded-2xl border bg-card ${
                    isToday ? 'border-brand-hair' : 'border-hair'
                  }`}
                >
                  <div className="flex items-center gap-2.5 px-3 py-2.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg ${
                        isToday ? `bg-brand ${ON_BRAND}` : 'bg-muted text-sub'
                      }`}
                    >
                      <span className="text-[9px] font-semibold leading-none">{dayName(day, true)}</span>
                      <span className="mt-0.5 text-body font-bold leading-none tnum">{dayNumberAr(day)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDay(day);
                        setTab('day');
                      }}
                      className="min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <div className="text-body-sm font-semibold text-ink">
                        {isToday ? 'النهاردة' : dayLabel(day, today)}
                      </div>
                      <div className="mt-0.5 text-micro text-muted-ink">
                        {dayTasks.length === 0
                          ? 'مفيش مهام'
                          : `${done}/${dayTasks.length} خلصوا · ${minutesOf(dayTasks)} دقيقة`}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => openNew(day)}
                      aria-label={`أضف مهمة ${dayLabel(day, today)}`}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-hair bg-background text-sub cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {dayTasks.length > 0 && (
                    <div className="border-t border-hair">
                      {dayTasks.slice(0, 3).map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => {
                            setSelectedDay(day);
                            setTab('day');
                          }}
                          className="flex w-full items-center gap-2 border-t border-hair px-3 py-1.5 text-start first:border-t-0 cursor-pointer"
                        >
                          <i
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              task.done ? 'bg-brand' : past ? 'bg-destructive' : 'bg-track'
                            }`}
                          />
                          <span
                            className={`truncate text-micro ${
                              task.done ? 'text-muted-ink line-through' : 'text-sub'
                            }`}
                          >
                            {task.title}
                          </span>
                        </button>
                      ))}
                      {dayTasks.length > 3 && (
                        <div className="px-3 py-1.5 text-[10px] font-semibold text-brand">
                          +{dayTasks.length - 3} مهام كمان
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <TemplatesCard
            hasSubjects={subjects.length > 0}
            hasExamWeek={exams.some((exam) => exam.daysLeft <= 7)}
            onNormalWeek={applyNormalWeek}
            onExamWeek={applyExamWeek}
          />
        </>
      ) : (
        <ProgressView
          tasks={plan.tasks}
          days={days}
          subjects={subjects}
          today={today}
          streak={streak}
          bestStreak={bestStreak}
          dailyTarget={plan.dailyTarget}
          weeklyTarget={plan.weeklyTarget}
          onBump={bumpTarget}
        />
      )}

      {sheet && (
        <TaskSheet
          key={sheet.key}
          date={sheet.date}
          task={sheet.task}
          subjects={subjects}
          onSave={saveTask}
          onDelete={sheet.task ? deleteTask : undefined}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}

/* ── قطع الواجهة ─────────────────────────────────────────────────── */

function Ring({ percent }: { percent: number }) {
  const size = 58;
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, percent)) / 100);

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--brand)"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <span className="absolute text-label font-bold text-ink tnum">{ar(percent)}%</span>
    </div>
  );
}

function TaskRow({
  task,
  subject,
  onToggle,
  onOpen,
}: {
  task: PlanTask;
  subject: string;
  onToggle: () => void;
  onOpen: () => void;
}) {
  return (
    <div className="flex items-center gap-2.5 border-t border-hair px-3 py-2.5 first:border-t-0">
      <button
        type="button"
        onClick={onToggle}
        aria-label={task.done ? 'رجّعها' : 'خلصتها'}
        aria-pressed={task.done}
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition-colors cursor-pointer ${
          task.done ? `border-brand bg-brand ${ON_BRAND}` : 'border-hair bg-background text-transparent'
        }`}
      >
        <Check className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-start cursor-pointer">
        <div
          className={`truncate text-body font-semibold ${
            task.done ? 'text-muted-ink line-through' : 'text-ink'
          }`}
        >
          {task.title}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-micro text-muted-ink">
          <span className="truncate">{subject}</span>
          <span aria-hidden>·</span>
          <span>{KIND_LABEL[task.kind]}</span>
          <span aria-hidden>·</span>
          <span className="tnum">{ar(task.minutes)} د</span>
          {task.moved ? <span className="text-destructive">· اتأجلت {ar(task.moved)}×</span> : null}
        </div>
      </button>
      <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[#B3B8C4]" />
    </div>
  );
}

function TemplateCard({
  title,
  note,
  count,
  icon,
  onClick,
}: {
  title: string;
  note: string;
  count: number;
  icon: ReactNode;
  onClick: () => void;
}) {
  const empty = count === 0;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={empty}
      className="flex flex-col rounded-xl border border-hair bg-card p-2.5 text-start transition-colors enabled:hover:border-brand/40 disabled:opacity-45 cursor-pointer disabled:cursor-default md:min-h-[164px] md:justify-between md:p-4"
    >
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-tint text-brand md:h-9 md:w-9">{icon}</span>
      <span className="mt-1.5 block text-label font-bold text-ink md:mt-3 md:text-body">{title}</span>
      <span className="mt-0.5 block text-[10px] leading-snug text-muted-ink md:text-micro">{empty ? 'مفيش حاجة تتحط' : note}</span>
      {!empty && (
        <span className="mt-1.5 inline-flex w-fit items-center rounded-full bg-canvas px-1.5 py-0.5 text-[10px] font-semibold text-sub tnum md:px-2 md:text-micro">
          {count === 1
            ? 'مهمة واحدة'
            : count === 2
              ? 'مهمتين'
              : `${count.toLocaleString('ar-EG')} مهام`}
        </span>
      )}
    </button>
  );
}

function WeekStrip({ days, exams, today }: { days: string[]; exams: UpcomingExam[]; today: string }) {
  const examDays = new Set(exams.map((e) => e.date));
  return (
    <section className="rounded-2xl border border-hair bg-card px-2 py-2.5">
      <div className="mb-1.5 flex items-center justify-between px-1">
        <span className="text-micro font-semibold text-ink">أسبوعك</span>
        <span className="text-[10px] text-muted-ink">النقطة معناها يوم امتحان</span>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const isToday = day === today;
          const hasExam = examDays.has(day);
          return (
            <div
              key={day}
              className={`rounded-lg px-0.5 py-1.5 text-center ${
                isToday ? 'bg-brand-tint' : 'bg-canvas'
              }`}
            >
              <div className={`truncate text-[9px] font-semibold ${isToday ? 'text-brand' : 'text-muted-ink'}`}>
                {dayName(day).replace(/^ال/, '')}
              </div>
              <div className={`mt-0.5 text-label font-bold tnum ${isToday ? 'text-brand' : 'text-ink'}`}>
                {dayNumberAr(day)}
              </div>
              <div className="mt-1 flex h-1.5 items-center justify-center">
                {hasExam && <i className="h-1.5 w-1.5 rounded-full bg-brand" />}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** 10:00 و15:00 → «10:00 ص – 3:00 م»، بنفس عُرف الساعة في التطبيق: أرقام لاتينية و ص/م. */
function examTimeLabel(exam: { start?: string; end?: string }): string {
  if (!exam.start || !exam.end) return '';
  const one = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    const suffix = h < 12 ? 'ص' : 'م';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
  };
  return `${one(exam.start)} – ${one(exam.end)}`;
}

function ExamCard({ exam, onPrep }: { exam: UpcomingExam; onPrep: () => void }) {
  return (
    <section className="flex flex-col rounded-2xl border border-brand-hair bg-brand-tint p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5 text-micro font-semibold text-brand">
            <i className="h-1.5 w-1.5 rounded-full bg-brand" />
            أقرب امتحان
          </span>
          <div className="mt-1 line-clamp-2 text-body font-bold leading-snug text-ink">{exam.course}</div>
          <div className="mt-0.5 text-micro text-sub">
            {dayName(exam.date)} {dayNumberAr(exam.date)} {monthName(exam.date)}
            {exam.start ? ` · ${examTimeLabel(exam)}` : ''}
            {exam.halls ? ` · قاعات ${toLatinDigits(exam.halls)}` : exam.hall ? ` · ${exam.hall}` : ''}
          </div>
        </div>
        <div className="shrink-0 text-center">
          <div className="text-[26px] font-bold leading-none text-brand tnum">{ar(exam.daysLeft)}</div>
          <div className="mt-0.5 text-[9px] font-semibold text-sub">
            {exam.daysLeft === 0 ? 'النهاردة' : exam.daysLeft === 1 ? 'بكرة' : 'يوم'}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onPrep}
        className={`mt-auto flex h-9 items-center justify-center gap-1.5 rounded-lg bg-brand text-body-sm font-semibold cursor-pointer ${ON_BRAND}`}
      >
        <Target className="h-3.5 w-3.5" />
        جهّز خطة استعداد
      </button>
    </section>
  );
}

function TemplatesCard({
  hasSubjects,
  hasExamWeek,
  onNormalWeek,
  onExamWeek,
}: {
  hasSubjects: boolean;
  hasExamWeek: boolean;
  onNormalWeek: () => void;
  onExamWeek: () => void;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-hair bg-card">
      <div className="flex items-center gap-1.5 border-b border-hair px-3 py-2.5">
        <LayoutTemplate className="h-3.5 w-3.5 text-sub" />
        <h2 className="text-label font-semibold text-ink">قوالب جاهزة</h2>
        <span className="ms-auto text-micro text-muted-ink">مبنية على جدولك</span>
      </div>
      <button
        type="button"
        onClick={onNormalWeek}
        disabled={!hasSubjects}
        className="flex w-full items-center gap-2.5 border-t border-hair px-3 py-2.5 text-start first:border-t-0 disabled:opacity-40 cursor-pointer"
      >
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted text-sub">
          <CalendarCheck2 className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-body-sm font-semibold text-ink">أسبوع عادي</div>
          <div className="text-micro text-muted-ink">مذاكرة كل محاضرة يومها وحل شيت قبل السكشن</div>
        </div>
        <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[#B3B8C4]" />
      </button>
      <button
        type="button"
        onClick={onExamWeek}
        disabled={!hasExamWeek}
        className="flex w-full items-center gap-2.5 border-t border-hair px-3 py-2.5 text-start disabled:opacity-40 cursor-pointer"
      >
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted text-sub">
          <Target className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-body-sm font-semibold text-ink">أسبوع الامتحانات</div>
          <div className="text-micro text-muted-ink">
            {hasExamWeek ? 'مراجعة موزعة على الأيام اللي قبل كل امتحان' : 'مفيش امتحان قريب مسجّل'}
          </div>
        </div>
        <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[#B3B8C4]" />
      </button>
    </section>
  );
}

function WeeklyTargetCard({
  done,
  planned,
  minutes,
  target,
  onBump,
}: {
  done: number;
  planned: number;
  minutes: number;
  target: number;
  onBump: (delta: number) => void;
}) {
  const percent = target === 0 ? 0 : Math.min(100, Math.round((done / target) * 100));
  return (
    <section className="rounded-2xl border border-hair bg-card p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-label font-semibold text-ink">هدف الأسبوع</h2>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[22px] font-bold leading-none text-ink tnum">{ar(done)}</span>
            <span className="text-body-sm text-sub">من {ar(target)} مهام</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onBump(-1)}
            aria-label="قلل الهدف"
            className="grid h-7 w-7 place-items-center rounded-lg border border-hair bg-background text-sub cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onBump(1)}
            aria-label="زود الهدف"
            className="grid h-7 w-7 place-items-center rounded-lg border border-hair bg-background text-sub cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%`, transition: 'width 0.4s ease' }} />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-micro text-muted-ink">
        <span className="tnum">{ar(planned)} مهمة مخططة · {ar(minutes)} دقيقة</span>
        <span className="tnum font-semibold text-brand">{ar(percent)}%</span>
      </div>
    </section>
  );
}

function ProgressView({
  tasks,
  days,
  subjects,
  today,
  streak,
  bestStreak,
  dailyTarget,
  weeklyTarget,
  onBump,
}: {
  tasks: PlanTask[];
  days: string[];
  subjects: Array<{ id: string; short: string }>;
  today: string;
  streak: number;
  bestStreak: number;
  dailyTarget: number;
  weeklyTarget: number;
  onBump: (key: 'dailyTarget' | 'weeklyTarget', delta: number) => void;
}) {
  const weekSet = new Set(days);
  const weekTasks = tasks.filter((task) => weekSet.has(task.date));
  const weekDone = weekTasks.filter((task) => task.done).length;
  const weekPercent = weekTasks.length === 0 ? 0 : Math.round((weekDone / weekTasks.length) * 100);
  const weekMinutesDone = minutesOf(weekTasks.filter((task) => task.done));

  const last14 = Array.from({ length: 14 }, (_, index) => addDays(today, index - 13));
  const perDay = last14.map((day) => ({
    day,
    minutes: minutesOf(tasks.filter((task) => task.done && task.doneAt === day)),
  }));
  const peak = Math.max(60, ...perDay.map((item) => item.minutes));

  const bySubject = subjects
    .map((subject) => {
      const items = weekTasks.filter((task) => task.courseId === subject.id);
      return { subject, total: items.length, done: items.filter((task) => task.done).length };
    })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatTile icon={<TrendingUp className="h-3.5 w-3.5" />} label="خطة الأسبوع" value={`${ar(weekPercent)}%`} hint={`${ar(weekDone)} من ${ar(weekTasks.length)} مهام`} />
        <StatTile icon={<Timer className="h-3.5 w-3.5" />} label="دقايق خلصت" value={`${ar(weekMinutesDone)}`} hint="دقيقة هذا الأسبوع" />
        <StatTile icon={<Flame className="h-3.5 w-3.5" />} label="سلسلة الأيام" value={`${ar(streak)}`} hint={streak === 1 ? 'يوم متصل' : 'أيام متصلة'} />
        <StatTile icon={<ListChecks className="h-3.5 w-3.5" />} label="أطول سلسلة" value={`${ar(bestStreak)}`} hint="أحسن أداء ليك" />
      </div>

      <section className="rounded-2xl border border-hair bg-card p-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-label font-semibold text-ink">آخر 14 يوم</h2>
          <span className="text-micro text-muted-ink">دقايق مذاكرة اتقفلت</span>
        </div>
        <div className="mt-2.5 flex h-16 items-end gap-1">
          {perDay.map((item) => (
            <div key={item.day} className="flex h-full flex-1 flex-col justify-end" title={`${dayLabel(item.day, today)} · ${item.minutes} دقيقة`}>
              <div
                className={`w-full rounded-sm ${item.minutes > 0 ? 'bg-brand' : 'bg-track'}`}
                style={{ height: `${Math.max(4, Math.round((item.minutes / peak) * 100))}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[9px] text-muted-ink">
          <span>{dayNumberAr(last14[0])} {monthName(last14[0])}</span>
          <span>النهاردة</span>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3 py-2.5">
          <h2 className="text-label font-semibold text-ink">توزيع المواد على الأسبوع</h2>
        </div>
        {bySubject.length === 0 ? (
          <p className="px-3 py-4 text-center text-micro text-muted-ink">
            اربط مهامك بموادك وهتشوف هنا كل مادة شغالة فيها إيه.
          </p>
        ) : (
          bySubject.map((row) => (
            <div key={row.subject.id} className="border-t border-hair px-3 py-2 first:border-t-0">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-body-sm font-semibold text-ink">{row.subject.short}</span>
                <span className="shrink-0 text-micro text-muted-ink tnum">
                  {row.done}/{row.total}
                </span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-track">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${Math.round((row.done / row.total) * 100)}%` }}
                />
              </div>
            </div>
          ))
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3 py-2.5">
          <h2 className="text-label font-semibold text-ink">الأهداف</h2>
        </div>
        <TargetRow
          label="مهام اليوم"
          value={dailyTarget}
          onBump={(delta) => onBump('dailyTarget', delta)}
        />
        <TargetRow
          label="مهام الأسبوع"
          value={weeklyTarget}
          onBump={(delta) => onBump('weeklyTarget', delta)}
        />
      </section>
    </>
  );
}

function StatTile({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-hair bg-card p-3">
      <div className="flex items-center gap-1.5 text-micro text-muted-ink">
        <span className="grid h-[18px] w-[18px] place-items-center rounded-md bg-muted text-sub">{icon}</span>
        {label}
      </div>
      <div className="mt-1.5 text-[22px] font-bold leading-none text-ink tnum">{value}</div>
      <div className="mt-1 text-[10px] text-muted-ink">{hint}</div>
    </div>
  );
}

function TargetRow({ label, value, onBump }: { label: string; value: number; onBump: (delta: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-hair px-3 py-2 first:border-t-0">
      <span className="text-body-sm text-sub">{label}</span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onBump(-1)}
          aria-label={`قلل ${label}`}
          className="grid h-7 w-7 place-items-center rounded-lg border border-hair bg-background text-sub cursor-pointer"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-6 text-center text-body font-bold text-ink tnum">{ar(value)}</span>
        <button
          type="button"
          onClick={() => onBump(1)}
          aria-label={`زود ${label}`}
          className="grid h-7 w-7 place-items-center rounded-lg border border-hair bg-background text-sub cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <section className="rounded-2xl border border-hair bg-card p-5 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-tint text-brand">
        <CalendarCheck2 className="h-6 w-6" />
      </div>
      <h2 className="mt-2.5 text-title font-bold text-ink">خطتك لسه فاضية</h2>
      <p className="mx-auto mt-1 max-w-[36ch] text-body-sm leading-relaxed text-sub">
        ابدأ بقالب مبني على جدول محاضراتك ومواعيد امتحاناتك، أو ضيف أول مهمة بنفسك.
      </p>
      <div className="mt-3.5 grid gap-1.5">
        <button
          type="button"
          onClick={onAdd}
          className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-hair bg-background text-body-sm font-semibold text-ink cursor-pointer"
        >
          <Plus className="h-4 w-4 text-sub" />
          ضيف مهمة بنفسي
        </button>
      </div>
      <div className="mt-3.5 grid grid-cols-3 gap-1 border-t border-hair pt-2.5">
        {['مهام مربوطة بموادك', 'هدف يومي وأسبوعي', 'سلسلة أيام'].map((hint) => (
          <span key={hint} className="text-[10px] leading-snug text-muted-ink">
            {hint}
          </span>
        ))}
      </div>
    </section>
  );
}
