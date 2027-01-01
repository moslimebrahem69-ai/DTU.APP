import type { Quiz } from './types';
import { PLC_QUIZ_1 } from './plcQuiz1';
import { PLC_QUIZ_2 } from './plcQuiz2';
import { PLC_MIDTERM_2026 } from './plcMidterm2026';
import { PNEUMATICS_MOCK } from './pneumaticsMock';
import { HYDRAULICS_QUIZ } from './hydraulicsQuiz';
import { HYDRAULICS_QUIZ1 } from './hydraulicsQuiz1';
import { HYDRAULICS_MIDTERM_MCQ } from './hydraulicsMidtermMcq';

/* الأحدث فوق: كويز ١ وأسئلة الميد الاختياري، وبعدهم الكويزات.
   الاتنين بيعرضوا أسئلة الورقة نفسها عن قصد — ده قراره: يلاقيها من أي
   مدخل يدوس عليه. */
export const QUIZZES: Quiz[] = [
  HYDRAULICS_QUIZ1,
  HYDRAULICS_MIDTERM_MCQ,
  HYDRAULICS_QUIZ,
  PNEUMATICS_MOCK,
  PLC_MIDTERM_2026,
  PLC_QUIZ_1,
  PLC_QUIZ_2,
];

export function findQuiz(id?: string): Quiz | undefined {
  if (!id) return undefined;
  return QUIZZES.find((q) => q.id === id);
}

export type { Quiz, QuizQuestion, QuizVisual, MathNode } from './types';
