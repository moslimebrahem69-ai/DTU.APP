/* ── جدول امتحانات نهاية الترم (رسمي من الكلية) ─────────────────────────────
   الجدول ده بيتعرض لكل طالب في قسم الاختبارات على طول، مش محتاج حد يكتب
   مواعيده بإيده. التواريخ من ورقة الكلية: الفصل الأول ٢٠٢٦/٢٠٢٧،
   الفرقة الثانية ميكاترونكس، الفترة الثانية.
   القاعات مش مكتوبة هنا لأنها مش مطلوبة.
   إضافة جدول سنة/قسم جديد: زوّد مفتاح `<yearId>:<deptId>` هنا. */

export interface OfficialExam {
  id: string;
  /** اسم المادة بالعربي زي ما هو في ورقة الكلية */
  subject: string;
  /** الاسم الإنجليزي زي ما هو في الورقة */
  subjectEn: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface OfficialSchedule {
  term: string;
  year: string;
  /** الفترة اللي كل الامتحانات فيها */
  window: { start: string; end: string };
  durationMinutes: number;
  exams: OfficialExam[];
}

const PLC: OfficialSchedule = {
  term: 'الترم الأول',
  year: '٢٠٢٦/٢٠٢٧',
  window: { start: '١٠:٠٠ ص', end: '٣:٠٠ م' },
  durationMinutes: 120,
  exams: [
    {
      id: 'plc',
      subject: 'المتحكم المنطقي المبرمج',
      subjectEn: 'PLC',
      date: '2026-12-30',
    },
    {
      id: 'pneumatics-hydraulics',
      subject: 'تطبيقات النيومانيك و الهيدروليك',
      subjectEn: 'Pneumatics and Hydraulics Practice',
      date: '2027-01-03',
    },
    {
      id: 'pc-based-control',
      subject: 'أساسيات التحكم بالحاسب',
      subjectEn: 'Fundamentals of PC-based Control',
      date: '2027-01-06',
    },
    {
      id: 'material-selection',
      subject: 'اختبار المواد',
      subjectEn: 'Material Selection for Technical Applications',
      date: '2027-01-10',
    },
    {
      id: 'mechatronics-programming',
      subject: 'برمجة لتطبيقات الميكاترونكس',
      subjectEn: 'Programming for Mechatronics Applications',
      date: '2027-01-13',
    },
  ],
};

const SCHEDULES: Record<string, OfficialSchedule> = {
  'year2:mechatronics': PLC,
};

export function officialScheduleFor(
  yearId: string | null | undefined,
  deptId: string | null | undefined
): OfficialSchedule | null {
  if (!yearId || !deptId) return null;
  return SCHEDULES[`${yearId}:${deptId}`] ?? null;
}

/** تاريخ محلي من غير ما يتزحزح بتوقيت UTC. */
export function examDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
