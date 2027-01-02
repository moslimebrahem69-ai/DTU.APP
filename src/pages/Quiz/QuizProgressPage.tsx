import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  ChevronLeft,
  ListChecks,
  Target,
  Trophy,
} from 'lucide-react';
import { QUIZZES } from '../../data/quizzes';
import { getAllBest } from '../../lib/quizProgress';
import { EXAM_BANK } from '../../data/examBank';
import { useStudentProfile } from '../../contexts/StudentProfileContext';
import { findDept, findYear } from '../../lib/studentProfile';

const ar = (v: number) => v.toLocaleString('ar-EG');

function dayLabel(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
  } catch {
    return '';
  }
}

/* ── لوحة تقدمي ─────────────────────────────────────────────────────────────
   كل كويز وكل امتحان في مكان واحد: أحسن نتيجة، الدرجة من الإجمالي، وعدد
   المحاولات. الأرقام بتيجي من نفس مكان ما المشغّل بيحفظ (على الجهاز)،
   والامتحانات اللي مالهاش مفتاح إجابة بتظهر «بدون درجة» بدل رقم وهمي. */
export function QuizProgressPage() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const best = useMemo(() => getAllBest(), []);

  const rows = QUIZZES.map((quiz) => {
    const record = best[quiz.id] ?? null;
    const marks = quiz.marksPerQuestion ?? 0;
    return {
      quiz,
      record,
      pct: record ? Math.round((record.score / Math.max(record.total, 1)) * 100) : 0,
      marks,
      marksEarned: record && marks ? record.score * marks : 0,
      marksTotal: marks ? quiz.questions.length * marks : 0,
    };
  });

  const taken = rows.filter((r) => r.record);
  const attempts = taken.reduce((sum, r) => sum + (r.record?.attempts ?? 0), 0);
  const avgPct = taken.length
    ? Math.round(taken.reduce((sum, r) => sum + r.pct, 0) / taken.length)
    : 0;

  const yearName = findYear(profile?.yearId)?.name ?? '';
  const deptName = findDept(profile?.yearId, profile?.deptId)?.name ?? '';

  const banks = EXAM_BANK.filter(
    (s) => s.yearId === (profile?.yearId ?? '') && s.deptId === (profile?.deptId ?? '')
  );

  const stats = [
    { icon: ListChecks, label: 'كويزات اتحلّت', value: `${ar(taken.length)} من ${ar(rows.length)}` },
    { icon: Target, label: 'متوسط نسبتك', value: taken.length ? `${ar(avgPct)}%` : '—' },
    { icon: Trophy, label: 'إجمالي المحاولات', value: ar(attempts) },
  ];

  return (
    <div className="mx-auto w-full max-w-[720px]" dir="rtl">
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-hair bg-card text-sub cursor-pointer"
          aria-label="رجوع"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-1.5 text-title font-bold text-ink">
            <BarChart3 className="h-4 w-4 text-brand" />
            لوحة تقدمي
          </h1>
          <p className="truncate text-micro text-muted-ink">
            كل كويز وكل امتحان، ونتيجتك في كل واحد
          </p>
        </div>
      </div>

      {profile && (
        <div className="mb-3 rounded-2xl border border-hair bg-card px-3.5 py-2.5">
          <p className="truncate text-label font-bold text-ink">{profile.fullName}</p>
          <p className="truncate text-micro text-muted-ink">
            {[yearName, deptName, `سكشن ${ar(profile.section)}`].filter(Boolean).join(' · ')}
          </p>
        </div>
      )}

      <div className="mb-4 grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-hair bg-card px-2.5 py-2.5 text-center">
            <s.icon className="mx-auto h-3.5 w-3.5 text-brand" />
            <p className="mt-1 text-label font-bold text-ink tnum">{s.value}</p>
            <p className="text-[10px] leading-tight text-muted-ink">{s.label}</p>
          </div>
        ))}
      </div>

      <section className="mb-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-title font-bold text-ink">
            <ListChecks className="h-4 w-4 text-brand" />
            الكويزات
          </h2>
          <span className="text-micro text-muted-ink">أحسن نتيجة، مش آخرها</span>
        </div>

        <div className="space-y-2">
          {rows.map(({ quiz, record, pct, marks, marksEarned, marksTotal }) => (
            <button
              key={quiz.id}
              type="button"
              onClick={() => navigate(`/exams/quiz/${quiz.id}`)}
              className="flex w-full items-center gap-3 rounded-2xl border border-hair bg-card px-3.5 py-3 text-start transition-colors hover:border-brand/40 cursor-pointer"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-bold text-ink">{quiz.title}</span>

                {record ? (
                  <>
                    <span className="mt-1 flex flex-wrap items-baseline gap-x-2 text-micro text-muted-ink">
                      <span className="font-bold text-ink tnum">
                        {ar(record.score)} من {ar(record.total)}
                      </span>
                      <span className="tnum">{ar(pct)}%</span>
                      {marks ? (
                        <span className="tnum">
                          {ar(marksEarned)} من {ar(marksTotal)} درجة
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-[10px] text-muted-ink">
                      <span>{ar(record.attempts)} محاولة</span>
                      <span>آخرها {dayLabel(record.at)}</span>
                    </span>
                    <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-track">
                      <span
                        className="block h-full rounded-full bg-brand"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                  </>
                ) : (
                  <span className="mt-1 block text-micro text-muted-ink">
                    لسه ما حلّتهوش · {ar(quiz.questions.length)} أسئلة
                    {marks ? ` · ${ar(marksTotal)} درجة` : ''}
                  </span>
                )}
              </span>
              <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink/60" />
            </button>
          ))}
        </div>
      </section>

      <section className="mb-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-title font-bold text-ink">
            <BookOpenCheck className="h-4 w-4 text-brand" />
            الامتحانات وبنوك الأسئلة
          </h2>
          <span className="text-micro text-muted-ink">بدون درجة</span>
        </div>

        {banks.length === 0 ? (
          <div className="rounded-2xl border border-hair bg-card px-3.5 py-5 text-center">
            <p className="text-label text-muted-ink">مفيش امتحانات مسجّلة لفرقتك لسه.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {banks.map((bank) => (
              <button
                key={bank.id}
                type="button"
                onClick={() => navigate('/exams')}
                className="flex w-full items-center gap-3 rounded-2xl border border-hair bg-card px-3.5 py-3 text-start transition-colors hover:border-brand/40 cursor-pointer"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-bold text-ink">{bank.name}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-micro text-muted-ink">
                    <span className="tnum">{ar(bank.count)} سؤال</span>
                    <span>· {bank.source}</span>
                    <span className="rounded-full border border-hair bg-canvas px-2 py-0.5 text-[10px] font-semibold">
                      مفيش مفتاح إجابة، فمفيش درجة تتسجل
                    </span>
                  </span>
                </span>
                <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink/60" />
              </button>
            ))}
          </div>
        )}
      </section>

      <p className="pb-4 text-center text-[10px] leading-relaxed text-muted-ink">
        نتيجتك محفوظة على الجهاز ده مع بياناتك، زي باقي التطبيق.
      </p>
    </div>
  );
}
