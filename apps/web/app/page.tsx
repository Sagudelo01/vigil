import { Analyzer } from '@/components/Analyzer';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Vigil</h1>
          <p className="mt-1 text-sm text-content-muted">
            Static analysis for JavaScript and TypeScript. Review security and bug findings without
            running the code.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Analyzer />

      <footer className="mt-12 border-t border-edge pt-6 text-xs text-content-muted">
        Analysis is syntactic and runs on the server. Submitted code is analyzed in memory and never
        stored or executed.
      </footer>
    </main>
  );
}
