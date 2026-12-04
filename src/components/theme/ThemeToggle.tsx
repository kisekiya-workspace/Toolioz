'use client';

import React, { useEffect, useState } from 'react';
import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';
import type { Locale } from '@/lib/localized-routes';

interface ThemeToggleProps {
  className?: string;
  variant?: 'ghost' | 'outline' | 'default';
  size?: 'sm' | 'default' | 'icon' | 'icon-sm';
  showLabel?: boolean;
  locale?: Locale;
}

const themeLabels: Record<Locale, [toggle: string, light: string, dark: string]> = {
  en: ['Toggle theme', 'Switch to light mode', 'Switch to dark mode'],
  hi: ['थीम बदलें', 'लाइट मोड चुनें', 'डार्क मोड चुनें'],
  'zh-hans': ['切换主题', '切换到浅色模式', '切换到深色模式'],
  ar: ['تبديل المظهر', 'التبديل إلى الوضع الفاتح', 'التبديل إلى الوضع الداكن'],
};

export function ThemeToggle({
  className = '',
  showLabel = false,
  locale = 'en',
}: ThemeToggleProps) {
  const { theme, resolvedTheme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [toggleLabel, lightLabel, darkLabel] = themeLabels[locale];

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label={toggleLabel}
        className={`flex size-8 items-center justify-center rounded-[6px] text-[#8f8f8f] ${className}`}
      >
        <span className="size-4 rounded-full bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
      </button>
    );
  }

  const isDark = resolvedTheme === 'dark';
  const action = isDark ? lightLabel : darkLabel;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={action}
      title={locale === 'en' ? `Current: ${theme} mode (Click to toggle)` : action}
      className={`relative flex size-8 items-center justify-center rounded-[6px] text-[#4d4d4d] hover:bg-[#ebebeb] hover:text-[#171717] dark:text-[#a1a1a1] dark:hover:bg-[#262626] dark:hover:text-[#ededed] ${className}`}
    >
      {isDark ? (
        <Sun size={15} className="text-amber-400 transition-transform duration-200 rotate-0 hover:rotate-45" />
      ) : (
        <Moon size={15} className="text-zinc-700 transition-transform duration-200 rotate-0 hover:-rotate-12" />
      )}
      {showLabel && (
        <span className="ml-2 text-xs font-medium capitalize">
          {locale === 'en' ? (isDark ? 'Light Mode' : 'Dark Mode') : action}
        </span>
      )}
    </button>
  );
}
