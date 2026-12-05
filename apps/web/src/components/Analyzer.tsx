'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { LIMITS, hasSourceExtension } from '@/lib/limits';
import type { AnalyzeResponse, ApiError } from '@/lib/types';
import { useI18n } from '@/i18n';
import { Results } from './Results';
import { ResultsSkeleton } from './ResultsSkeleton';

type Mode = 'content' | 'github';

const EXAMPLE = `const apiKey = "sk-live-7f3d9a2b8c1e4f6a0d5b";

function getUser(db, id) {
  const query = "SELECT * FROM users WHERE id = " + id;
  if (id == null) return;
  db.query(query).then((rows) => render(rows));
}

function render(rows) {
  document.body.innerHTML = rows.join(",");
  console.log("rendered", rows);
}
`;

export function Analyzer() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>('content');
  const [code, setCode] = useState('');
  const [filename, setFilename] = useState('input.ts');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyzeResponse | null>(null);
  const [demo, setDemo] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const onUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!hasSourceExtension(file.name)) {
      setError(t.errors.uploadType);
      return;
    }
    if (file.size > LIMITS.maxFileBytes) {
      setError(t.errors.uploadSize);
      return;
    }
    void file.text().then((text) => {
      setCode(text);
      setFilename(file.name);
      setError(null);
    });
  };

  const resolveApiError = (json: ApiError): string => {
    if (json.code && json.code in t.errors.byCode) {
      return t.errors.byCode[json.code as keyof typeof t.errors.byCode];
    }
    return json.error ?? t.errors.generic;
  };

  const analyze = async () => {
    const isDemo = mode === 'content' && code === EXAMPLE;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const payload = mode === 'content' ? { mode, code, filename } : { mode, url: url.trim() };
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) {
        setError(resolveApiError(json as ApiError));
        return;
      }
      setData(json as AnalyzeResponse);
      setDemo(isDemo);
    } catch {
      setError(t.errors.network);
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = mode === 'content' ? code.trim().length > 0 : url.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-edge bg-surface-raised p-4 sm:p-5">
        <div role="tablist" aria-label="Input mode" className="mb-4 flex gap-1">
          <ModeTab current={mode} value="content" onSelect={setMode}>
            {t.nav.paste}
          </ModeTab>
          <ModeTab current={mode} value="github" onSelect={setMode}>
            {t.nav.github}
          </ModeTab>
        </div>

        <div key={mode} className="motion-fade" role="tabpanel">
          {mode === 'content' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="filename" className="text-xs text-content-muted">
                  {t.form.fileName}
                </label>
                <input
                  id="filename"
                  value={filename}
                  onChange={(event) => setFilename(event.target.value)}
                  className="rounded-md border border-edge bg-surface px-2 py-1 text-sm text-content transition-colors"
                />
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="rounded-md border border-edge px-3 py-1 text-sm text-content-muted transition-colors hover:text-content active:scale-[0.97]"
                >
                  {t.form.upload}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCode(EXAMPLE);
                    setFilename('example.ts');
                  }}
                  className="text-sm text-brand hover:underline"
                >
                  {t.form.loadExample}
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".ts,.tsx,.js,.jsx,.mts,.cts,.mjs,.cjs"
                  onChange={onUpload}
                  className="sr-only"
                  aria-hidden="true"
                  tabIndex={-1}
                />
              </div>
              <label htmlFor="code" className="sr-only">
                {t.form.codeLabel}
              </label>
              <textarea
                id="code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                spellCheck={false}
                placeholder={t.form.codePlaceholder}
                className="h-72 w-full resize-y rounded-md border border-edge bg-surface p-3 font-mono text-sm text-content transition-colors placeholder:text-content-muted"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <label htmlFor="repo" className="text-xs text-content-muted">
                {t.form.repoLabel}
              </label>
              <input
                id="repo"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://github.com/owner/repo"
                className="w-full rounded-md border border-edge bg-surface px-3 py-2 text-sm text-content transition-colors"
              />
              <p className="text-xs text-content-muted">{t.form.repoHelp(LIMITS.maxFiles)}</p>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={analyze}
            disabled={loading || !canSubmit}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-on-brand transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:hover:brightness-100"
          >
            {loading ? t.action.analyzing : t.action.analyze}
          </button>
          {error && (
            <p role="alert" className="motion-fade text-sm text-danger">
              {error}
            </p>
          )}
        </div>
      </div>

      {loading ? <ResultsSkeleton /> : data && <Results data={data} demo={demo} />}
    </div>
  );
}

function ModeTab({
  current,
  value,
  onSelect,
  children,
}: {
  current: Mode;
  value: Mode;
  onSelect: (mode: Mode) => void;
  children: React.ReactNode;
}) {
  const selected = current === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={() => onSelect(value)}
      className={`rounded-md px-3 py-1.5 text-sm transition-colors active:scale-[0.97] ${
        selected ? 'bg-brand/10 text-content' : 'text-content-muted hover:text-content'
      }`}
    >
      {children}
    </button>
  );
}
