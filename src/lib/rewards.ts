import { useEffect, useState } from 'react';
import { LEVELS } from './points';

/* ── المكافآت: لقب + شكل حنكش ────────────────────────────────────────────
   كل حاجة بتتفتح بوصول المستوى، ومفيش حاجة بتتصرف: النقاط مبتنقصش، فاللي
   وصله الطالب بيفضل معاه. اللقب بيتعرض تحت اسمه في الهيرو، والشكل ده اللي
   حنكش بيلبسه في كل مكان بيظهر فيه. */

export type RewardLevel = {
  /** رقم المستوى (١ = مبتدئ) */
  level: number;
  levelName: string;
  points: number;
  /** اللقب اللي بيتعرض تحت الاسم */
  title: string;
};

export const TITLES: RewardLevel[] = LEVELS.map((lvl, i) => ({
  level: i + 1,
  levelName: lvl.name,
  points: lvl.min,
  title: [
    'بداية الطريق',
    'مذاكر منتظم',
    'بيحسب وقته',
    'قدوة في الدفعة',
    'نجم الدفعة',
    'أسطورة DTU',
  ][i],
}));

export const titleFor = (levelIndex: number): RewardLevel => TITLES[Math.min(levelIndex, TITLES.length - 1)];

/* ── أشكال حنكش ────────────────────────────────────────────────────────
   مفيش رسم جديد: الشكل زينة بتتركب على الرسمة الموجودة (نظارة، كاب،
   سمّاعات، تاج، هالة) وبتتقري على ٦٤ بكسل. */

export type LookId = 'classic' | 'glasses' | 'cap' | 'headphones' | 'crown' | 'halo';

export type Look = {
  id: LookId;
  name: string;
  hint: string;
  /** أقل مستوى بيفتح الشكل */
  level: number;
};

export const LOOKS: Look[] = [
  { id: 'classic', name: 'حنكش زي ما هو', hint: 'شكله الأصلي', level: 1 },
  { id: 'glasses', name: 'نظّارة', hint: 'نظّارة ذهبية على العينين', level: 2 },
  { id: 'cap', name: 'كاب التخرّج', hint: 'كاب بشريطة ذهبية', level: 3 },
  { id: 'headphones', name: 'سمّاعات', hint: 'سمّاعة مذاكرة', level: 4 },
  { id: 'crown', name: 'تاج', hint: 'تاج ذهبي', level: 5 },
  { id: 'halo', name: 'هالة النخبة', hint: 'هالة ذهبية فوق راسه', level: 6 },
];

export const lookById = (id: LookId): Look => LOOKS.find((l) => l.id === id) ?? LOOKS[0];
export const isLookUnlocked = (id: LookId, levelIndex: number) => levelIndex + 1 >= lookById(id).level;

const LOOK_KEY = 'dtu-hinkish-look-v1';

export function readLook(): LookId {
  try {
    const raw = localStorage.getItem(LOOK_KEY);
    if (raw && LOOKS.some((l) => l.id === raw)) return raw as LookId;
  } catch {
    /* تخزين مقفول: الشكل الأصلي. */
  }
  return 'classic';
}

export function writeLook(id: LookId) {
  try {
    localStorage.setItem(LOOK_KEY, id);
  } catch {
    /* مش مشكلة: الشكل بيفضل للجلسة دي. */
  }
  window.dispatchEvent(new Event('dtu-look-changed'));
}

export function useLook(): LookId {
  const [look, setLook] = useState<LookId>(readLook);
  useEffect(() => {
    const onChange = () => setLook(readLook());
    window.addEventListener('dtu-look-changed', onChange);
    return () => window.removeEventListener('dtu-look-changed', onChange);
  }, []);
  return look;
}
