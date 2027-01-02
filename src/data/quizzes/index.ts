import type { Quiz } from './types';
import { readFileQuizzes } from '../../lib/fileQuiz';
import { PLC_QUIZ_1 } from './plcQuiz1';
import { PLC_QUIZ_2 } from './plcQuiz2';
import { PLC_MIDTERM_2026 } from './plcMidterm2026';
import { PNEUMATICS_MOCK } from './pneumaticsMock';
import { HYDRAULICS_QUIZ } from './hydraulicsQuiz';
import { HYDRAULICS_QUIZ1 } from './hydraulicsQuiz1';
import { HYDRAULICS_MIDTERM_MCQ } from './hydraulicsMidtermMcq';
import { PC_LECTURE_TESTS } from './pcLectureTests';

/* الأحدث فوق: أسئلة الميد الاختياري، وبعده الكويزات.
   «كويز 1» اتشال من الليستة لأنه بقى نفس العشرة بتوع الميد بالحرف (نفس
   الورقة) — مدخلين بنفس الأسئلة تكرار. السيت نفسه موجود في HIDDEN_QUIZZES
   تحت، ويرجع بسطر واحد لو طلبه. */
export const QUIZZES: Quiz[] = [
  ...PC_LECTURE_TESTS,
  HYDRAULICS_MIDTERM_MCQ,
  HYDRAULICS_QUIZ,
  PNEUMATICS_MOCK,
  PLC_MIDTERM_2026,
  PLC_QUIZ_1,
  PLC_QUIZ_2,
];

/* سيت موجود بس مش ظاهر في الليستة: كويز 1 (نفس أسئلة الميد) */
export const HIDDEN_QUIZZES: Quiz[] = [HYDRAULICS_QUIZ1];

export function findQuiz(id?: string): Quiz | undefined {
  if (!id) return undefined;
  const built = QUIZZES.find((q) => q.id === id);
  if (built) return built;
  /* اختبارات الطالب من ملفاته: محفوظة على جهازه هو بس */
  return readFileQuizzes()[id];
}

export type { Quiz, QuizQuestion, QuizVisual, MathNode } from './types';
