import type { Quiz } from './types';
import { PLC_QUIZ_1 } from './plcQuiz1';
import { PLC_QUIZ_2 } from './plcQuiz2';
import { PLC_MIDTERM_2026 } from './plcMidterm2026';
import { PNEUMATICS_MOCK } from './pneumaticsMock';
import { HYDRAULICS_QUIZ } from './hydraulicsQuiz';

/* الأحدث فوق: ورقة الميد الأول، وبعدها الكويزات */
export const QUIZZES: Quiz[] = [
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
