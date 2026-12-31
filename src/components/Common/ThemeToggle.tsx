import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { ThemePicker } from './ThemePicker';

/* زرار المظهر في الهيدر بيفتح البيكر بدل ما يقلب ليلي/نهاري على طول:
   الثيم بقى عيلة كاملة، والاختيار محتاج شاشة توريه. */
export function ThemeToggle() {
  const { mode } = useTheme();

  return (
    <ThemePicker>
      <button
        type="button"
        className="w-8 h-8 rounded-lg bg-card border border-hair tap-44 text-sub hover:text-ink transition-colors flex items-center justify-center shrink-0 cursor-pointer"
        title="المظهر"
        aria-label="المظهر"
      >
        {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </ThemePicker>
  );
}
