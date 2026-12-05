'use client';

import { useMemo, useState } from 'react';
import type { Severity } from '@sagudelo01/vigil';
import type { AnalyzeResponse } from '@/lib/types';
import { useI18n } from '@/i18n';
import { SeverityBadge } from './SeverityBadge';
import { FindingCard } from './FindingCard';
import { CountUp } from './CountUp';
import { ExplainPanel } from './ai/ExplainPanel';
import { useAiConfig } from './ai/AiConfigContext';
import { findingKey, useExplanations } from './ai/useExplanations';

const SEVERITIES: Severity[] = ['error', 'warning', 'info'];
const MAX_EXPLAIN_ALL = 10;

export function Results({ data, demo = false }: { data: AnalyzeResponse; demo?: boolean }) {
  const { t } = useI18n();
  const { result, sources } = data;
  const { apiKey } = useAiConfig();
  const { states, explain } = useExplanations(demo);
  const [active, setActive] = useState<Set<Severity>>(new Set(SEVERITIES));
  const [rule, setRule] = useState<string>('all');
  const [explainingAll, setExplainingAll] = useState(false);

  const canExplain = demo || apiKey.trim().length > 0;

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

  const explainAll = async () => {
    setExplainingAll(true);
    for (const finding of filtered.slice(0, MAX_EXPLAIN_ALL)) {
      await explain(finding, sources[finding.file]);
    }
    setExplainingAll(false);
  };

  const total = result.findings.length;

  return (
    <section aria-label="Analysis results" className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t.stats.files} value={result.filesAnalyzed} index={0} />
        <Stat label={t.stats.errors} value={result.counts.error} tone="text-danger" index={1} />
        <Stat label={t.stats.warnings} value={result.counts.warning} tone="text-warn" index={2} />
        <Stat label={t.stats.info} value={result.counts.info} tone="text-note" index={3} />
      </div>

      {total === 0 ? (
        <p className="motion-rise rounded-lg border border-edge bg-surface-raised p-4 text-sm text-content">
          {t.results.clean(result.filesAnalyzed)}
        </p>
      ) : (
        <>
          <ExplainPanel />

          <div className="motion-rise flex flex-wrap items-center gap-3">
            <div className="flex gap-2" role="group" aria-label={t.results.filterSeverity}>
              {SEVERITIES.map((severity) => (
                <button
                  key={severity}
                  type="button"
                  aria-pressed={active.has(severity)}
                  onClick={() => toggleSeverity(severity)}
                  className={`rounded-md border px-2.5 py-1 text-xs transition-all active:scale-[0.97] ${
                    active.has(severity)
                      ? 'border-brand bg-brand/10 text-content'
                      : 'border-edge text-content-muted hover:text-content'
                  }`}
                >
                  <SeverityBadge severity={severity} />
                  <span className="ml-1.5">{result.counts[severity]}</span>
                </button>
              ))}
            </div>

            {canExplain && (
              <button
                type="button"
                onClick={explainAll}
                disabled={explainingAll}
                className="rounded-md border border-edge px-2.5 py-1 text-xs text-content-muted transition-colors hover:text-content active:scale-[0.97] disabled:opacity-60"
              >
                {explainingAll ? t.ai.explaining : t.ai.explainAll}
              </button>
            )}

            <label className="ml-auto flex items-center gap-2 text-xs text-content-muted">
              {t.results.rule}
              <select
                value={rule}
                onChange={(event) => setRule(event.target.value)}
                className="rounded-md border border-edge bg-surface-raised px-2 py-1 text-content transition-colors"
              >
                <option value="all">{t.results.allRules}</option>
                {presentRules.map(([id, count]) => (
                  <option key={id} value={id}>
                    {id} ({count})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {!canExplain && <p className="text-xs text-content-muted">{t.ai.needKey}</p>}

          {filtered.length === 0 ? (
            <p className="text-sm text-content-muted">{t.results.noMatch}</p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((finding, index) => {
                const key = findingKey(finding);
                return (
                  <li
                    key={`${key}-${index}`}
                    className="motion-rise"
                    style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
                  >
                    <FindingCard
                      finding={finding}
                      source={sources[finding.file]}
                      demo={demo}
                      canExplain={canExplain}
                      explainState={states[key]}
                      onExplain={() => explain(finding, sources[finding.file])}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function Stat({
  label,
  value,
  tone,
  index,
}: {
  label: string;
  value: number;
  tone?: string;
  index: number;
}) {
  return (
    <div
      className="motion-rise rounded-lg border border-edge bg-surface-raised p-3"
      style={{ animationDelay: `${index * 55}ms` }}
    >
      <div className={`text-2xl font-semibold tabular-nums ${tone ?? 'text-content'}`}>
        <CountUp value={value} />
      </div>
      <div className="text-xs uppercase tracking-wide text-content-muted">{label}</div>
    </div>
  );
}
