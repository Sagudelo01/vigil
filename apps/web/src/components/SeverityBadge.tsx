import type { Severity } from '@vigil/core';

const STYLES: Record<Severity, string> = {
  error: 'bg-danger/15 text-danger',
  warning: 'bg-warn/15 text-warn',
  info: 'bg-note/15 text-note',
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium uppercase tracking-wide ${STYLES[severity]}`}
    >
      {severity}
    </span>
  );
}
