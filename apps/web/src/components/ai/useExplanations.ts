'use client';

import { useCallback, useState } from 'react';
import type { Finding } from '@sagudelo01/vigil';
import { useI18n } from '@/i18n';
import type { AiErrorCode } from '@/lib/ai/errors';
import type { Explanation } from '@/lib/ai/schema';
import { getDemoExplanation } from '@/lib/ai/demo';
import { useAiConfig } from './AiConfigContext';

export interface ExplainState {
  status: 'idle' | 'loading' | 'done' | 'error';
  data?: Explanation;
  errorCode?: AiErrorCode;
}

export function findingKey(finding: Finding): string {
  return `${finding.ruleId}:${finding.file}:${finding.line}:${finding.column}`;
}

function sliceContext(source: string | undefined, line: number): string | undefined {
  if (!source) return undefined;
  const lines = source.split('\n');
  const start = Math.max(0, line - 1 - 6);
  const end = Math.min(lines.length, line + 6);
  return lines.slice(start, end).join('\n');
}

export function useExplanations(demo: boolean) {
  const { lang } = useI18n();
  const { provider, model, apiKey } = useAiConfig();
  const [states, setStates] = useState<Record<string, ExplainState>>({});

  const set = (key: string, state: ExplainState) =>
    setStates((current) => ({ ...current, [key]: state }));

  const explain = useCallback(
    async (finding: Finding, source?: string): Promise<void> => {
      const key = findingKey(finding);

      if (demo) {
        const data = getDemoExplanation(finding.ruleId, lang);
        set(key, data ? { status: 'done', data } : { status: 'error', errorCode: 'bad_response' });
        return;
      }

      if (!apiKey.trim()) return;
      set(key, { status: 'loading' });
      try {
        const response = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider,
            model,
            apiKey,
            lang,
            finding: {
              ruleId: finding.ruleId,
              message: finding.message,
              severity: finding.severity,
              file: finding.file,
              line: finding.line,
              column: finding.column,
              snippet: finding.snippet,
              context: sliceContext(source, finding.line),
            },
          }),
        });
        const json = await response.json();
        if (!response.ok) {
          set(key, { status: 'error', errorCode: (json.code as AiErrorCode) ?? 'provider_error' });
          return;
        }
        set(key, { status: 'done', data: json.explanation as Explanation });
      } catch {
        set(key, { status: 'error', errorCode: 'network' });
      }
    },
    [demo, lang, provider, model, apiKey],
  );

  return { states, explain };
}
