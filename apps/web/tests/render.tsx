import type { ReactElement } from 'react';
import { render, type RenderResult } from '@testing-library/react';
import { I18nProvider } from '@/i18n';
import { AiConfigProvider } from '@/components/ai/AiConfigContext';

/** Renders a component inside the app providers (English by default). */
export function renderWithI18n(ui: ReactElement): RenderResult {
  return render(
    <I18nProvider>
      <AiConfigProvider>{ui}</AiConfigProvider>
    </I18nProvider>,
  );
}
