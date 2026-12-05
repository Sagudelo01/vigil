'use client';

import type { Finding } from '@vigil/core';
import { translateFinding, useI18n } from '@/i18n';
import { SeverityBadge } from './SeverityBadge';
import { CodeViewer } from './CodeViewer';

interface FindingCardProps {
  finding: Finding;
  source?: string;
}

export function FindingCard({ finding, source }: FindingCardProps) {
  const { t, lang } = useI18n();
  const { message, suggestion } = translateFinding(finding, lang);

  return (
    <article className="rounded-lg border border-edge bg-surface-raised p-4 transition-colors hover:border-content-muted/60">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <SeverityBadge severity={finding.severity} />
        <span className="font-mono text-xs text-content-muted">{finding.ruleId}</span>
        <span className="font-mono text-xs text-content-muted">
          {finding.file}:{finding.line}:{finding.column}
        </span>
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
    </article>
  );
}
