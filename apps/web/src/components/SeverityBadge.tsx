'use client';

import type { Severity } from '@sagudelo01/vigil';
import { useI18n } from '@/i18n';

const STYLES: Record<Severity, string> = {
  error: 'bg-danger/15 text-danger',
  warning: 'bg-warn/15 text-warn',
  info: 'bg-note/15 text-note',
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { t } = useI18n();
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium uppercase tracking-wide ${STYLES[severity]}`}
    >
      {t.severity[severity]}
    </span>
  );
}
