'use client';

import { useI18n } from '@/i18n';
import type { Lang } from '@/i18n';

const OPTIONS: { value: Lang; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'es', label: 'ES' },
];

export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.language.label}
      className="inline-flex overflow-hidden rounded-md border border-edge"
    >
      {OPTIONS.map((option) => {
        const active = lang === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => setLang(option.value)}
            className={`px-2.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
              active ? 'bg-brand/15 text-content' : 'text-content-muted hover:text-content'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
