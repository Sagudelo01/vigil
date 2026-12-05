'use client';

import type { Finding } from '@sagudelo01/vigil';
import { translateFinding, useI18n } from '@/i18n';
import { SeverityBadge } from './SeverityBadge';
import { CodeViewer } from './CodeViewer';
import { ExplanationCard } from './ai/ExplanationCard';
import type { ExplainState } from './ai/useExplanations';

interface FindingCardProps {
  finding: Finding;
  source?: string;
  demo?: boolean;
  canExplain?: boolean;
  explainState?: ExplainState;
  onExplain?: () => void;
}

export function FindingCard({
  finding,
  source,
  demo = false,
  canExplain = false,
  explainState,
  onExplain,
}: FindingCardProps) {
  const { t, lang } = useI18n();
  const { message, suggestion } = translateFinding(finding, lang);
  const status = explainState?.status ?? 'idle';

  return (
    <article className="rounded-lg border border-edge bg-surface-raised p-4 transition-colors hover:border-content-muted/60">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <SeverityBadge severity={finding.severity} />
        <span className="font-mono text-xs text-content-muted">{finding.ruleId}</span>
        <span className="font-mono text-xs text-content-muted">
          {finding.file}:{finding.line}:{finding.column}
        </span>
        {onExplain && (canExplain || demo) && (
          <button
            type="button"
            onClick={onExplain}
            disabled={status === 'loading'}
            className="ml-auto rounded-md border border-edge px-2.5 py-1 text-xs text-content-muted transition-colors hover:text-content active:scale-[0.97] disabled:opacity-60"
          >
            {status === 'loading' ? t.ai.explaining : t.ai.explain}
          </button>
        )}
      </div>

      <p className="mt-2 text-sm text-content">{message}</p>

      {source ? (
        <div className="mt-3">
          <CodeViewer content={source} line={finding.line} column={finding.column} />
        </div>
      ) : (
        finding.snippet && (
          <pre className="mt-3 overflow-x-auto rounded-md border border-edge bg-surface px-3 py-2 font-mono text-xs text-content">
            {finding.snippet}
          </pre>
        )
      )}

      {suggestion && (
        <p className="mt-3 text-sm text-content-muted">
          <span className="font-medium text-brand">{t.finding.fix}</span> {suggestion}
        </p>
      )}

      {status === 'done' && explainState?.data && (
        <ExplanationCard explanation={explainState.data} demo={demo} />
      )}
      {status === 'error' && (
        <p role="alert" className="motion-fade mt-3 text-sm text-danger">
          {explainState?.errorCode ? t.ai.errors[explainState.errorCode] : t.ai.errorGeneric}
        </p>
      )}
    </article>
  );
}
