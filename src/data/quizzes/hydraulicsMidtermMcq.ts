import type { Quiz } from './types';
import { HYDRAULICS_QUIZ1 } from './hydraulicsQuiz1';

/* ── أسئلة الميد الاختياري ───────────────────────────────────────────────
   الورقة اللي معاه هي المصدر الوحيد: 10 أسئلة اختيار من متعدد بنفس نصها
   الإنجليزي ونفس ترتيب الاختيارات ونفس الإجابة الصح.

   قبل كده كان السيت ده متوصّل بأسئلة الامتحان التدريبي (17 سؤال مش من
   الورقة)، فالميد اللي بيفتح من هنا مكانش هو الورقة. دلوقتي الاتنين
   بيقروا من نفس المصدر (HYDRAULICS_QUIZ1) — مفيش نص متكرر يتفرّع، فمستحيل
   يتغيّر واحد فيهم ويسيب التاني. */

export const HYDRAULICS_MIDTERM_MCQ: Quiz = {
  id: 'hydraulics-midterm-mcq-2027',
  title: 'أسئلة الميد الاختياري — هيدروليك',
  titleEn: 'Hydraulics, Midterm Multiple Choice',
  subtitle: 'الجزء الاختياري من الميد لوحده، 10 أسئلة بتصحيح فوري',
  subtitleEn: 'The multiple-choice part of the midterm on its own, marked instantly',
  course: 'تطبيقات الهيدروليك والنيوماتيك',
  /* المادة والترم من كتالوج الفرقة والقسم، مش من الاسم. */
  courseId: 'pneumatics-hydraulics',
  kind: 'midterm',
  courseEn: 'Applied Hydraulics and Pneumatics',
  source: 'الجزء الاختياري من ميد المادة، 2026/2027',
  marksPerQuestion: 1,
  defaultLang: 'ar',
  questions: HYDRAULICS_QUIZ1.questions.map((question) => ({ ...question })),
};
