const CONTEXT = 3;

interface CodeViewerProps {
  content: string;
  line: number;
  column: number;
}

/** Shows a small window of source around a finding, with the offending
 * line marked. The content is rendered as text, never executed. */
export function CodeViewer({ content, line, column }: CodeViewerProps) {
  const lines = content.split('\n');
  const start = Math.max(1, line - CONTEXT);
  const end = Math.min(lines.length, line + CONTEXT);

  const rows = [];
  for (let n = start; n <= end; n += 1) {
    const isTarget = n === line;
    rows.push(
      <div
        key={n}
        aria-current={isTarget ? 'true' : undefined}
        className={`flex gap-3 px-3 ${isTarget ? 'bg-danger/10' : ''}`}
      >
        <span className="w-10 shrink-0 select-none text-right text-content-muted">{n}</span>
        <code className="whitespace-pre-wrap break-words text-content">{lines[n - 1] || ' '}</code>
      </div>,
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-edge bg-surface font-mono text-xs leading-6">
      {rows}
      <div className="sr-only">
        Issue at line {line}, column {column}.
      </div>
    </div>
  );
}
