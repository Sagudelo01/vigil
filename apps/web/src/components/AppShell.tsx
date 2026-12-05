'use client';

import { I18nProvider, useI18n } from '@/i18n';
import { Analyzer } from './Analyzer';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';
import { AiConfigProvider } from './ai/AiConfigContext';

export function AppShell() {
  return (
    <I18nProvider>
      <AiConfigProvider>
        <AppContent />
      </AiConfigProvider>
    </I18nProvider>
  );
}

function AppContent() {
  const { t } = useI18n();
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.header.title}</h1>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-content-muted">
            {t.header.description}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <Analyzer />

      <footer className="mt-12 border-t border-edge pt-6 text-xs leading-relaxed text-content-muted">
        {t.footer}
      </footer>
    </main>
  );
}
