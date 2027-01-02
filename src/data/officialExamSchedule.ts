/* ── جدول امتحانات نهاية الترم (رسمي من الكلية) ─────────────────────────────
   مفيش بيانات جديدة هنا: المصدر الوحيد للجدول هو FINALS_PLAN في finalsData.ts،
   ونفس المصدر اللي كارت «أقرب امتحان» في الرئيسية وخطة المذاكرة بيقروا منه.
   الملف ده بيحوّله للشكل اللي صفحة الاختبارات بتعرضه (اسم عربي + إنجليزي،
   وفترة واحدة للامتحانات كلها). إضافة امتحان أو تعديل تاريخ: من finalsData. */

import { FINALS_PLAN } from './finalsData';

/** الاسم الإنجليزي زي ما هو في ورقة الكلية — للعرض بس. */
const SUBJECT_EN: Record<string, string> = {
  'plc-final': 'PLC',
  'pneumatics-final': 'Pneumatics and Hydraulics Practice',
  'pc-control-final': 'Fundamentals of PC-based Control',
  'material-selection-final': 'Material Selection for Technical Applications',
  'mechatronics-programming-final': 'Programming for Mechatronics Applications',
};

export interface OfficialExam {
  id: string;
  subject: string;
  subjectEn: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface OfficialSchedule {
  term: string;
  year: string;
  window: { start: string; end: string };
  durationMinutes: number;
  exams: OfficialExam[];
}

export function officialScheduleFor(
  yearId: string | null | undefined,
  deptId: string | null | undefined
): OfficialSchedule | null {
  if (!yearId || !deptId) return null;

  const exams = FINALS_PLAN.filter((exam) => exam.yearId === yearId && exam.deptId === deptId)
    .map((exam) => ({
      id: exam.id,
      subject: exam.course,
      subjectEn: SUBJECT_EN[exam.id] ?? '',
      date: exam.date,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (exams.length === 0) return null;

  return {
    term: 'الترم الأول',
    year: '2026/2027',
    window: { start: '10:00 ص', end: '3:00 م' },
    durationMinutes: 120,
    exams,
  };
}

/** تاريخ محلي من غير ما يتزحزح بتوقيت UTC. */
export function examDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
