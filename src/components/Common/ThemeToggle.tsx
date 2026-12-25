import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleDarkLight } = useTheme();

  return (
    <button
      onClick={toggleDarkLight}
      className="w-8 h-8 rounded-lg bg-card border border-hair tap-44 text-sub hover:text-ink transition-colors flex items-center justify-center shrink-0 cursor-pointer"
      title={theme === 'dark' ? 'التفعيل للوضع المضيء' : 'التفعيل للوضع المظلم'}
      aria-label="Toggle Theme"
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}