import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { computePoints, levelFor } from '../lib/points';
import {
  FAMILIES,
  isUnlocked,
  parseTheme,
  serializeTheme,
  themeAttribute,
  type ThemeChoice,
  type ThemeFamily,
  type ThemeMode,
} from '../lib/themes';

/* الثيم بقى عيلة × وضع. اللي بيتخزن مفتاح واحد (dtu-theme) بشكل
   «عيلة:وضع»، وأي قيمة قديمة بتتحوّل عند القراءة. */

interface ThemeContextType {
  theme: string;
  family: ThemeFamily;
  mode: ThemeMode;
  setTheme: (theme: string) => void;
  setFamily: (family: ThemeFamily) => void;
  setMode: (mode: ThemeMode) => void;
  toggleDarkLight: () => void;
  animationsEnabled: boolean;
  toggleAnimations: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'dtu-theme';

function initialChoice(): ThemeChoice {
  const choice = parseTheme(localStorage.getItem(STORAGE_KEY));
  /* لو الثيم المحفوظ لعيلة مقفولة (جهاز مشترك، بروفايل اتمسح)، بنرجع
     للمحايد بدل ما نسيب ثيم مقفول شغال. */
  const levelIndex = levelFor(computePoints().total).index;
  if (!isUnlocked(choice.family, levelIndex)) return { family: 'neutral', mode: choice.mode };
  return choice;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoice] = useState<ThemeChoice>(initialChoice);

  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('dtu-animations');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, serializeTheme(choice));
    document.documentElement.setAttribute('data-theme', themeAttribute(choice));
    document.documentElement.classList.toggle('dark', choice.mode === 'dark');
  }, [choice]);

  /* لون شريط المتصفح/النظام بيتبع الثيم المختار جوه التطبيق، مش إعدادات
     الجهاز بس، عشان مفيش شريط بلون مختلف تحت أو فوق الصفحة. */
  useEffect(() => {
    const canvas = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
    if (!canvas) return;
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((tag) => tag.setAttribute('content', canvas));
  }, [choice]);

  useEffect(() => {
    localStorage.setItem('dtu-animations', JSON.stringify(animationsEnabled));
    document.documentElement.setAttribute('data-animations', animationsEnabled.toString());
  }, [animationsEnabled]);

  const setFamily = useCallback((family: ThemeFamily) => {
    const levelIndex = levelFor(computePoints().total).index;
    if (!isUnlocked(family, levelIndex)) return;
    setChoice((prev) => ({ ...prev, family }));
  }, []);

  const setMode = useCallback((mode: ThemeMode) => {
    setChoice((prev) => ({ ...prev, mode }));
  }, []);

  /* أي نداء قديم بـsetTheme('light'|'dark'|'blue'...) بيتفسّر بنفس المحلّل. */
  const setTheme = useCallback((next: string) => {
    const parsed = parseTheme(next);
    const levelIndex = levelFor(computePoints().total).index;
    if (!isUnlocked(parsed.family, levelIndex)) return;
    setChoice(parsed);
  }, []);

  const toggleDarkLight = useCallback(() => {
    setChoice((prev) => ({ ...prev, mode: prev.mode === 'dark' ? 'light' : 'dark' }));
  }, []);

  const toggleAnimations = useCallback(() => {
    setAnimationsEnabled((prev: boolean) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      theme: serializeTheme(choice),
      family: choice.family,
      mode: choice.mode,
      setTheme,
      setFamily,
      setMode,
      toggleDarkLight,
      animationsEnabled,
      toggleAnimations,
    }),
    [choice, setTheme, setFamily, setMode, toggleDarkLight, animationsEnabled, toggleAnimations],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/** كل العائلات مع حالة الفتح للعرض في البيكر. */
export function useThemeFamilies() {
  const { family, mode } = useTheme();
  const level = useMemo(() => levelFor(computePoints().total), []);
  return {
    level,
    items: FAMILIES.map((info) => ({
      ...info,
      unlocked: isUnlocked(info.id, level.index),
      active: info.id === family,
    })),
    family,
    mode,
  };
}
