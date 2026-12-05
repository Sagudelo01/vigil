'use client';

import { useI18n } from '@/i18n';
import { PROVIDERS, PROVIDER_IDS, type ProviderId } from '@/lib/ai/providers';
import { useAiConfig } from './AiConfigContext';

export function ExplainPanel() {
  const { t } = useI18n();
  const { provider, model, apiKey, remember, setProvider, setModel, setApiKey, setRemember } =
    useAiConfig();
  const current = PROVIDERS[provider];

  return (
    <section
      aria-label={t.ai.panelTitle}
      className="motion-rise rounded-lg border border-edge bg-surface-raised p-4"
    >
      <h2 className="text-sm font-semibold">{t.ai.panelTitle}</h2>
      <p className="mt-1 text-xs leading-relaxed text-content-muted">{t.ai.notice}</p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs text-content-muted">
          {t.ai.provider}
          <select
            value={provider}
            onChange={(event) => setProvider(event.target.value as ProviderId)}
            className="rounded-md border border-edge bg-surface px-2 py-1.5 text-sm text-content transition-colors"
          >
            {PROVIDER_IDS.map((id) => (
              <option key={id} value={id}>
                {PROVIDERS[id].label}
                {PROVIDERS[id].freeTier ? ` — ${t.ai.freeTier}` : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-content-muted">
          {t.ai.model}
          <input
            value={model}
            onChange={(event) => setModel(event.target.value)}
            spellCheck={false}
            className="rounded-md border border-edge bg-surface px-2 py-1.5 font-mono text-sm text-content transition-colors"
          />
        </label>
      </div>

      <div className="mt-3 flex flex-col gap-1 text-xs text-content-muted">
        <div className="flex items-center justify-between">
          <label htmlFor="ai-key">{t.ai.apiKey}</label>
          <a
            href={current.keysUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="text-brand hover:underline"
          >
            {t.ai.getKey}
          </a>
        </div>
        <input
          id="ai-key"
          type="password"
          value={apiKey}
          autoComplete="off"
          onChange={(event) => setApiKey(event.target.value)}
          placeholder={t.ai.apiKeyPlaceholder}
          className="rounded-md border border-edge bg-surface px-2 py-1.5 font-mono text-sm text-content transition-colors"
        />
      </div>

      <label className="mt-3 flex items-center gap-2 text-xs text-content-muted">
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
          className="accent-brand"
        />
        {t.ai.remember}
      </label>
      {remember && <p className="mt-1 text-xs text-warn">{t.ai.rememberWarning}</p>}
    </section>
  );
}
