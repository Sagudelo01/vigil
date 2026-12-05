'use client';

import { useState } from 'react';
import { useI18n } from '@/i18n';
import type { Explanation } from '@/lib/ai/schema';

export function ExplanationCard({
  explanation,
  demo = false,
}: {
  explanation: Explanation;
  demo?: boolean;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(explanation.fixedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable; the fix is still visible to copy manually.
    }
  };

  return (
    <div className="motion-fade mt-3 space-y-3 rounded-md border border-edge bg-surface p-3">
      {demo && (
        <span className="inline-flex items-center rounded bg-note/15 px-1.5 py-0.5 text-xs font-medium uppercase tracking-wide text-note">
          {t.ai.demoBadge}
        </span>
      )}

      <Field label={t.ai.why} value={explanation.why} />
      <Field label={t.ai.impact} value={explanation.impact} />

      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-content-muted">
            {t.ai.fix}
          </span>
          <button
            type="button"
            onClick={copy}
            className="rounded border border-edge px-2 py-0.5 text-xs text-content-muted transition-colors hover:text-content active:scale-[0.97]"
          >
            {copied ? t.ai.copied : t.ai.copy}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-md border border-edge bg-surface-raised px-3 py-2 font-mono text-xs text-content">
          {explanation.fixedCode}
        </pre>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium uppercase tracking-wide text-content-muted">{label}</div>
      <p className="mt-0.5 text-sm text-content">{value}</p>
    </div>
  );
}
