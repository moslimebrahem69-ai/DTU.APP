import type { Mock } from './types';
import { HYDRAULICS_FINAL_MOCK } from './hydraulicsFinal';

/* الامتحانات التدريبية التفاعلية: الأحدث فوق */
export const MOCKS: Mock[] = [HYDRAULICS_FINAL_MOCK];

export function findMock(id?: string): Mock | undefined {
  if (!id) return undefined;
  return MOCKS.find((m) => m.id === id);
}

export type { Mock, MockMcq, MockPart, MockQuestion } from './types';
