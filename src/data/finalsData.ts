// خطة الامتحانات النهائية — الفرقة الثانية، ميكاترونكس، الترم الأول.
// التواريخ والأوقات من جدول الكلية: كل امتحان من 10 الصبح لـ 3 العصر، والورقة ساعتين.
// القاعات من 3 لـ 6، فمفيش قاعة واحدة متأكدة — بنسيب hall فاضية لحد ما تيجي من الجدول الرسمي.

export interface FinalExam {
  id: string;
  course: string;
  /** YYYY-MM-DD */
  date: string;
  hall?: string;
  /** بداية ونهاية اليوم اللي فيه الامتحان، بصيغة 24 ساعة */
  start?: string;
  end?: string;
  /** نطاق القاعات، زي «3–6»، لما القاعة نفسها مش معروفة */
  halls?: string;
  route?: string;
  /** الفرقة والقسم اللي الامتحان بتاعهم — الرئيسية بتعرض بس امتحانات الطالب. */
  yearId?: string;
  deptId?: string;
  /** معرّف المادة في collegeData. الربط بالاسم بيتكسر (النيوماتيك/النيوماتيك)،
      فالمعرّف هو اللي بيوصل كارت الامتحان بمواد المادة نفسها. */
  courseId?: string;
}

const FINAL_TIME = { start: '10:00', end: '15:00', halls: '3–6' } as const;

export const FINALS_PLAN: FinalExam[] = [
  {
    id: 'plc-final',
    courseId: 'plc',
    course: 'PLC — التحكم المنطقي المبرمج',
    date: '2026-12-30',
    ...FINAL_TIME,
    route: '/exams',
    yearId: 'year2',
    deptId: 'mechatronics',
  },
  {
    id: 'pneumatics-final',
    courseId: 'pneumatics-hydraulics',
    course: 'تطبيقات النيوماتيك والهيدروليك',
    date: '2027-01-03',
    ...FINAL_TIME,
    route: '/exams',
    yearId: 'year2',
    deptId: 'mechatronics',
  },
  {
    id: 'pc-control-final',
    courseId: 'pc-control-basics',
    course: 'أساسيات التحكم بالحاسبات (PC)',
    date: '2027-01-06',
    ...FINAL_TIME,
    route: '/exams',
    yearId: 'year2',
    deptId: 'mechatronics',
  },
  {
    id: 'material-selection-final',
    courseId: 'material-selection',
    course: 'اختيار المواد',
    date: '2027-01-10',
    ...FINAL_TIME,
    route: '/exams',
    yearId: 'year2',
    deptId: 'mechatronics',
  },
  {
    id: 'mechatronics-programming-final',
    courseId: 'matlab-mechatronics',
    course: 'برمجة لتطبيقات الميكاترونيكس (Matlab)',
    date: '2027-01-13',
    ...FINAL_TIME,
    route: '/exams',
    yearId: 'year2',
    deptId: 'mechatronics',
  },
];
