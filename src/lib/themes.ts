import { LEVELS } from './points';

/* ── عائلات الثيمات ─────────────────────────────────────────────────────
   اثنتاشر عيلة: المحايد و«فحمي» مجانيين لكل الناس (نهاري وليلي)، وبعدهم
   عيلتين مع كل مستوى — فالطالب بياخد شكلين جديدين كل ما يطلع مستوى، مش
   شكل واحد. الثيم بيتفتح بوصول المستوى، ومفيش نقاط بتتصرف. */

export type ThemeFamily =
  | 'neutral' | 'graphite' | 'blue' | 'teal' | 'green' | 'olive'
  | 'violet' | 'magenta' | 'gold' | 'copper' | 'crimson' | 'indigo';
export type ThemeMode = 'light' | 'dark';

export type FamilyInfo = {
  id: ThemeFamily;
  name: string;
  /** أقل مستوى بيفتح العيلة (1 = متاح للكل) */
  level: number;
  /** نقطة بداية المستوى ده */
  points: number;
  levelName: string;
  hint: string;
  /** ألوان العينة في البيكر — نفس توكنز العيلة النهارية */
  preview: { canvas: string; card: string; brand: string; ink: string };
};

const RAW_FAMILIES = [
  { id: 'neutral', name: 'محايد', level: 1, points: 0, levelName: '', hint: 'أزرق نيلي وذهبي', preview: { canvas: '#F5F2EA', card: '#FFFDF7', brand: '#0E2247', ink: '#0A1730' } },
  { id: 'graphite', name: 'فحمي', level: 1, points: 0, levelName: '', hint: 'رمادي فحمي وذهبي', preview: { canvas: '#EFF0F1', card: '#F7F8F9', brand: '#232A34', ink: '#191E24' } },
  { id: 'blue', name: 'أزرق', level: 2, points: 100, levelName: '', hint: 'أزرق صريح', preview: { canvas: '#ECEFF3', card: '#F8FAFC', brand: '#102A47', ink: '#0C1D32' } },
  { id: 'teal', name: 'فيروزي', level: 2, points: 100, levelName: '', hint: 'فيروزي بارد', preview: { canvas: '#ECF3F3', card: '#F6FBFA', brand: '#104247', ink: '#0C2E32' } },
  { id: 'green', name: 'أخضر', level: 3, points: 250, levelName: '', hint: 'أخضر زمردي', preview: { canvas: '#ECF3F1', card: '#F8FCFA', brand: '#104733', ink: '#0C3224' } },
  { id: 'olive', name: 'زيتوني', level: 3, points: 250, levelName: '', hint: 'زيتوني دافي', preview: { canvas: '#EFF3ED', card: '#FAFCF6', brand: '#274314', ink: '#1B2F0E' } },
  { id: 'violet', name: 'بنفسجي', level: 4, points: 500, levelName: '', hint: 'بنفسجي ملكي', preview: { canvas: '#EFECF3', card: '#FAF8FC', brand: '#2A1047', ink: '#1D0C32' } },
  { id: 'magenta', name: 'أرجواني', level: 4, points: 500, levelName: '', hint: 'أرجواني جسور', preview: { canvas: '#F3ECF2', card: '#FCF8FB', brand: '#46113B', ink: '#310D29' } },
  { id: 'gold', name: 'ذهبي', level: 5, points: 900, levelName: '', hint: 'ذهبي غني', preview: { canvas: '#F3F0EC', card: '#FCFAF8', brand: '#472F10', ink: '#32210C' } },
  { id: 'copper', name: 'نحاسي', level: 5, points: 900, levelName: '', hint: 'نحاسي نحاس', preview: { canvas: '#F3EEEC', card: '#FCF9F7', brand: '#461F11', ink: '#31160D' } },
  { id: 'crimson', name: 'عنّابي', level: 6, points: 1500, levelName: '', hint: 'عنّابي غامق', preview: { canvas: '#F3ECED', card: '#FCF8F9', brand: '#47101B', ink: '#320C13' } },
  { id: 'indigo', name: 'لازوردي', level: 6, points: 1500, levelName: '', hint: 'لازوردي غامق', preview: { canvas: '#EDECF3', card: '#F8F8FC', brand: '#1B1047', ink: '#130C32' } },
] as const;

export const FAMILIES: FamilyInfo[] = RAW_FAMILIES.map((family) => ({
  ...family,
  levelName: LEVELS[family.level - 1]?.name ?? '',
}));

export const familyById = (id: ThemeFamily): FamilyInfo => FAMILIES.find((f) => f.id === id) ?? FAMILIES[0];

export type ThemeChoice = { family: ThemeFamily; mode: ThemeMode };

const FAMILY_IDS = FAMILIES.map((f) => f.id) as string[];

/** القيم القديمة كانت light/dark/blue/green/yellow/violet/royal. */
const LEGACY: Record<string, ThemeFamily> = {
  yellow: 'gold',
  royal: 'crimson',
};

export function parseTheme(stored: string | null): ThemeChoice {
  if (!stored) return { family: 'neutral', mode: 'light' };
  if (stored === 'light') return { family: 'neutral', mode: 'light' };
  if (stored === 'dark') return { family: 'neutral', mode: 'dark' };

  const [rawFamily, mode] = stored.split(':');
  const family = (LEGACY[rawFamily] ?? rawFamily) as ThemeFamily;
  if (FAMILY_IDS.includes(family)) {
    return { family, mode: mode === 'dark' ? 'dark' : 'light' };
  }
  return { family: 'neutral', mode: 'light' };
}

export const serializeTheme = ({ family, mode }: ThemeChoice) => `${family}:${mode}`;

/** اللي بيتكتب في data-theme. المحايد بيفضل light/dark زي الأول عشان
    قواعد CSS القديمة تفضل شغالة حرفيًا. */
export function themeAttribute({ family, mode }: ThemeChoice): string {
  if (family === 'neutral') return mode;
  return family;
}

/** مستوى الطالب بيفتح العيلة دي ولا لأ. */
export const isUnlocked = (family: ThemeFamily, levelIndex: number) => levelIndex + 1 >= familyById(family).level;
