import type { Quiz } from './types';
import { HYDRAULICS_FINAL_MOCK } from '../mocks/hydraulicsFinal';

/* ── أسئلة الميد الاختياري لوحدها ─────────────────────────────────────────
   الجزء الاختياري من ميد الهيدروليك، مأخوذ حرفيًا من نفس مصدر الامتحان
   التدريبي — نفس النص ونفس ترتيب الاختيارات ونفس الإجابة الصح ونفس الشرح،
   من غير أي إعادة كتابة. الفرق إن هنا مجموعة مستقلة بتتصحح لوحدها وبتدي
   درجة في الآخر، مش جوّه الامتحان الكامل. */

export const HYDRAULICS_MIDTERM_MCQ: Quiz = {
  id: 'hydraulics-midterm-mcq-2027',
  title: 'أسئلة الميد الاختياري — هيدروليك',
  titleEn: 'Hydraulics, Midterm Multiple Choice',
  subtitle: 'الجزء الاختياري من الميد لوحده، ١٠ أسئلة بتصحيح فوري',
  subtitleEn: 'The multiple-choice part of the midterm on its own, marked instantly',
  course: 'تطبيقات الهيدروليك والنيوماتيك',
  courseEn: 'Applied Hydraulics and Pneumatics',
  source: 'الجزء الاختياري من ميد المادة، ٢٠٢٦/٢٠٢٧',
  marksPerQuestion: 1,
  defaultLang: 'ar',
  questions: HYDRAULICS_FINAL_MOCK.mcqs.map((mcq) => ({
    id: mcq.id,
    prompt: mcq.prompt,
    promptEn: mcq.promptEn,
    options: mcq.options,
    correct: mcq.correct,
    explanation: mcq.explanation,
    explanationEn: mcq.explanationEn,
  })),
};
