// خطة الامتحانات النهائية — الفرقة الثانية، ميكاترونكس، الترم الأول.
// التواريخ من جدول الكلية. القاعة متعمّد إنها فاضية لحد ما تتأكد من الجدول الرسمي.

export interface FinalExam {
  id: string;
  course: string;
  /** YYYY-MM-DD */
  date: string;
  hall?: string;
  route?: string;
  /** الفرقة والقسم اللي الامتحان بتاعهم — الرئيسية بتعرض بس امتحانات الطالب. */
  yearId?: string;
  deptId?: string;
}

export const FINALS_PLAN: FinalExam[] = [
  {
    id: 'plc-final',
    course: 'PLC — التحكم المنطقي المبرمج',
    date: '2026-12-30',
    route: '/exams',
    yearId: 'year2',
    deptId: 'mechatronics',
  },
];
