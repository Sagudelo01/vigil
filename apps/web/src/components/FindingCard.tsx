import type { Finding } from '@vigil/core';
import { SeverityBadge } from './SeverityBadge';
import { CodeViewer } from './CodeViewer';

interface FindingCardProps {
  finding: Finding;
  source?: string;
}

export function FindingCard({ finding, source }: FindingCardProps) {
  return (
    <article className="rounded-lg border border-edge bg-surface-raised p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <SeverityBadge severity={finding.severity} />
        <span className="font-mono text-xs text-content-muted">{finding.ruleId}</span>
        <span className="font-mono text-xs text-content-muted">
          {finding.file}:{finding.line}:{finding.column}
        </span>
      </div>

      <p className="mt-2 text-sm text-content">{finding.message}</p>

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

      {finding.suggestion && (
        <p className="mt-3 text-sm text-content-muted">
          <span className="font-medium text-brand">Fix</span> {finding.suggestion}
        </p>
      )}
    </article>
  );
}
