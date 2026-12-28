/* ── ملفات الكورسات اللي بتنزل من التطبيق ──────────────────────────────────
   الملفات نفسها في public/files، فبتتخدم من نفس الدومين وبتشتغل من غير
   أي صلاحية درايف. إضافة ملف جديد: حط الـ PDF في public/files وزوّد سطر هنا. */

export type CourseFile = {
  id: string;
  title: string;
  course: string;
  kind: 'pdf';
  url: string;
  sizeBytes: number;
  addedAt: string;
  note: string;
};

export const COURSE_FILES: CourseFile[] = [
  {
    id: 'plc-mock-final',
    title: 'امتحان تجريبي — PLC فاينل (٦٠ درجة) + نموذج الإجابة',
    course: 'المتحكم المنطقي المبرمج (PLC)',
    kind: 'pdf',
    url: '/files/plc-mock-final-exam.pdf',
    sizeBytes: 948361,
    addedAt: '2026-12-28',
    note: 'نفس شكل الامتحان: ١٠ اختيار من متعدد (٢٠ درجة)، ونقطة Logic Gates وتلات نقاط Ladder (٤٠ درجة).',
  },
  {
    id: 'plc-revision-sheet',
    title: 'ورقة تلخيص — Logic Gates و Ladder',
    course: 'المتحكم المنطقي المبرمج (PLC)',
    kind: 'pdf',
    url: '/files/plc-revision-sheet.pdf',
    sizeBytes: 858001,
    addedAt: '2026-12-28',
    note: 'البوابات المنطقية وإزاي بتترسم في الـ ladder، والمالمسات والكويلز والتايمرات والعدادات.',
  },
  {
    id: 'plc-quiz-1-solution',
    title: 'كويز PLC — بالحل (١٠ أسئلة)',
    course: 'المتحكم المنطقي المبرمج (PLC)',
    kind: 'pdf',
    url: '/files/plc-quiz-1-solution.pdf',
    sizeBytes: 231263,
    addedAt: '2026-12-28',
    note: 'نفس الكويز اللي في قسم الاختبارات، نسخة PDF بالتصحيح ودرجتك فيه.',
  },
];

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes.toLocaleString('ar-EG')} بايت`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb).toLocaleString('ar-EG')} كيلو`;
  return `${(kb / 1024).toLocaleString('ar-EG', { maximumFractionDigits: 1 })} ميجا`;
}
