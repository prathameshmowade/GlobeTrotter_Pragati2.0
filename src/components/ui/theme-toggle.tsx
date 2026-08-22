'use client';

import { useEffect, useState } from 'react';
import { useThemeStore } from '@/stores/theme-store';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export default function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('globetrotter_theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, [setTheme]);

  if (!mounted) {
    return (
      <button
        className={`p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${className}`}
        aria-label="Toggle theme"
      >
        <Sun className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={`inline-flex items-center gap-2 p-2 rounded-xl transition-all ${
        theme === 'dark'
          ? 'text-amber-400 hover:bg-slate-800/80 bg-slate-900/60 border border-slate-700/60'
          : 'text-slate-600 hover:bg-slate-100/90 bg-white/80 border border-slate-200/80'
      } ${className}`}
      title={theme === 'dark' ? 'Switch to Daylight Sky' : 'Switch to Midnight Sky'}
      aria-label="Toggle theme"
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {theme === 'dark' ? (
          <Moon className="w-4 h-4 text-amber-300 animate-scale-in" />
        ) : (
          <Sun className="w-4 h-4 text-amber-500 animate-scale-in" />
        )}
      </div>
      {showLabel && (
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
          {theme === 'dark' ? 'Midnight Mode' : 'Daylight Mode'}
        </span>
      )}
    </button>
  );
}
