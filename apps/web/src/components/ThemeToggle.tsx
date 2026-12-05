'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n';

type Theme = 'light' | 'dark';

export function ThemeToggle() {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('vigil-theme', next);
    } catch {
      // Ignore storage being unavailable; the toggle still works for the session.
    }
  };

  const label = theme === 'dark' ? t.theme.toLight : t.theme.toDark;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t.theme.aria(label)}
      className="rounded-md border border-edge bg-surface-raised px-3 py-1.5 text-sm text-content-muted transition-colors hover:text-content active:scale-[0.97]"
    >
      {label}
    </button>
  );
}
