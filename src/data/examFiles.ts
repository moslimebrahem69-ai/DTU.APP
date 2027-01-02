/* ── ملفات الامتحانات والمراجعة ────────────────────────────────────────────
   دي أوراق امتحانات ومراجعة، مش ملفات كورسات، فمكانها قسم الاختبارات.
   الملفات نفسها في public/files، فبتتخدم من نفس الدومين وبتتفتح جوه التطبيق
   من غير أي صلاحية درايف. إضافة ملف جديد: حط الـ PDF في public/files وزوّد سطر هنا. */

export type ExamFile = {
  id: string;
  title: string;
  kind: 'pdf';
  url: string;
  sizeBytes: number;
  addedAt: string;
  note: string;
  /* المادة اللي الملف بتاعها، وkind بيقول هو سيت ولا ورقة مراجعة. */
  courseId?: string;
  kind2?: 'quiz' | 'midterm' | 'lecture' | 'final' | 'review';
};

export const EXAM_FILES: ExamFile[] = [
  {
    id: 'plc-mock-final',
    title: 'امتحان تجريبي — PLC فاينل (60 درجة) + نموذج الإجابة',
    kind: 'pdf',
    url: '/files/plc-mock-final-exam.pdf',
    sizeBytes: 948361,
    addedAt: '2026-12-28',
    note: 'نفس شكل الامتحان: 10 اختيار من متعدد (20 درجة)، ونقطة Logic Gates وتلات نقاط Ladder (40 درجة).',
    courseId: 'plc',
    kind2: 'final',
  },
  {
    id: 'plc-revision-sheet',
    title: 'ورقة تلخيص — Logic Gates و Ladder',
    kind: 'pdf',
    url: '/files/plc-revision-sheet.pdf',
    sizeBytes: 858001,
    addedAt: '2026-12-28',
    note: 'البوابات المنطقية وإزاي بتترسم في الـ ladder، والمالمسات والكويلز والتايمرات والعدادات.',
    courseId: 'plc',
    kind2: 'review',
  },
  {
    id: 'plc-quiz-1-solution',
    title: 'كويز PLC — بالحل (10 أسئلة)',
    kind: 'pdf',
    url: '/files/plc-quiz-1-solution.pdf',
    sizeBytes: 231263,
    addedAt: '2026-12-28',
    note: 'نفس الكويز اللي في قسم الاختبارات، نسخة PDF بالتصحيح ودرجتك فيه.',
    courseId: 'plc',
    kind2: 'quiz',
  },
];

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes.toLocaleString('ar-EG')} بايت`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb).toLocaleString('ar-EG')} كيلو`;
  return `${(kb / 1024).toLocaleString('ar-EG', { maximumFractionDigits: 1 })} ميجا`;
}
