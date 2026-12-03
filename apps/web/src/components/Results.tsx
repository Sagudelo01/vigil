'use client';

import { useMemo, useState } from 'react';
import type { Severity } from '@vigil/core';
import type { AnalyzeResponse } from '@/lib/types';
import { SeverityBadge } from './SeverityBadge';
import { FindingCard } from './FindingCard';

const SEVERITIES: Severity[] = ['error', 'warning', 'info'];

export function Results({ data }: { data: AnalyzeResponse }) {
  const { result, sources } = data;
  const [active, setActive] = useState<Set<Severity>>(new Set(SEVERITIES));
  const [rule, setRule] = useState<string>('all');

  const presentRules = useMemo(() => {
    const counts = new Map<string, number>();
    for (const finding of result.findings) {
      counts.set(finding.ruleId, (counts.get(finding.ruleId) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [result.findings]);

  const filtered = useMemo(
    () =>
      result.findings.filter(
        (finding) => active.has(finding.severity) && (rule === 'all' || finding.ruleId === rule),
      ),
    [result.findings, active, rule],
  );

  const toggleSeverity = (severity: Severity) => {
    setActive((current) => {
      const next = new Set(current);
      if (next.has(severity)) next.delete(severity);
      else next.add(severity);
      return next;
    });
  };

  const total = result.findings.length;

  return (
    <section aria-label="Analysis results" className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Files" value={result.filesAnalyzed} />
        <Stat label="Errors" value={result.counts.error} tone="text-danger" />
        <Stat label="Warnings" value={result.counts.warning} tone="text-warn" />
        <Stat label="Info" value={result.counts.info} tone="text-note" />
      </div>

      {total === 0 ? (
        <p className="rounded-lg border border-edge bg-surface-raised p-4 text-sm text-content">
          No issues found across {result.filesAnalyzed} file(s).
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-2" role="group" aria-label="Filter by severity">
              {SEVERITIES.map((severity) => (
                <button
                  key={severity}
                  type="button"
                  aria-pressed={active.has(severity)}
                  onClick={() => toggleSeverity(severity)}
                  className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                    active.has(severity)
                      ? 'border-brand bg-brand/10 text-content'
                      : 'border-edge text-content-muted'
                  }`}
                >
                  <SeverityBadge severity={severity} />
                  <span className="ml-1.5">{result.counts[severity]}</span>
                </button>
              ))}
            </div>

            <label className="ml-auto flex items-center gap-2 text-xs text-content-muted">
              Rule
              <select
                value={rule}
                onChange={(event) => setRule(event.target.value)}
                className="rounded-md border border-edge bg-surface-raised px-2 py-1 text-content"
              >
                <option value="all">All rules</option>
                {presentRules.map(([id, count]) => (
                  <option key={id} value={id}>
                    {id} ({count})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-content-muted">No findings match the current filters.</p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((finding, index) => (
                <li key={`${finding.ruleId}-${finding.file}-${finding.line}-${index}`}>
                  <FindingCard finding={finding} source={sources[finding.file]} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-lg border border-edge bg-surface-raised p-3">
      <div className={`text-2xl font-semibold ${tone ?? 'text-content'}`}>{value}</div>
      <div className="text-xs uppercase tracking-wide text-content-muted">{label}</div>
    </div>
  );
}
