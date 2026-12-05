import { useI18n } from '@/i18n';

/** Placeholder shown while an analysis is in flight. */
export function ResultsSkeleton() {
  const { t } = useI18n();
  return (
    <section aria-busy="true" aria-label={t.results.loading} className="space-y-5">
      <p className="text-sm text-content-muted">{t.results.loading}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[70px] animate-pulse rounded-lg border border-edge bg-surface-raised"
          />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-lg border border-edge bg-surface-raised"
          />
        ))}
      </div>
    </section>
  );
}
