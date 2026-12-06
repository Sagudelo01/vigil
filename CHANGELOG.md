# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Published the CLI to npm as `@sagudelo01/vigil`, runnable with
  `npx @sagudelo01/vigil analyze .`.
- Reusable GitHub Action (`action.yml`) that runs the published CLI with
  `path`, `format`, and `fail-on` inputs and can upload SARIF to code scanning.

- Optional AI explanations in the web app (bring your own key). Choose a
  provider (Gemini, Groq, OpenRouter, DeepSeek, Qwen, OpenAI, or Anthropic),
  model, and key, then explain a finding or all findings. Each answer gives the
  reason, impact, and corrected code as zod-validated JSON, in the active
  language, with a copy button and a keyless demo mode. The key is kept in
  session storage by default and never stored on the server; analyzed code is
  treated as untrusted input to resist prompt injection.
- Web interface in English and Spanish: a language selector in the header that
  starts from the browser language, persists the choice, and translates the UI
  and the rule messages. The CLI and the core stay in English.
- Subtle, professional animations: staggered entrance for the summary and
  findings, animated counters, a loading skeleton, and tab, filter, and theme
  transitions, all honoring `prefers-reduced-motion`.

### Fixed

- `no-sql-concatenation` no longer flags strings that merely contain a SQL
  keyword, such as a `className` with `select-none`. It now requires a real
  statement structure (a command plus its clause) and ignores JSX.

### Added

- Web interface (`apps/web`), a Next.js app that reuses the analysis core.
  Paste or upload a file, or analyze a public GitHub repository, then review a
  severity summary, filterable findings, and a code viewer that marks each line.
- `analyzeContent` in the core, a single in-memory analysis path shared by the
  CLI and the web app.
- API safeguards: zod validation, size and file-count limits, a basic
  per-client rate limit, and clear error handling. Submitted code is never
  stored or executed.

### Changed

- Restructured the project into a pnpm workspace with `packages/core` and
  `apps/web`. The published core package is now `@sagudelo01/vigil`; the `vigil`
  command-line tool is unchanged.
- Updated CI to lint, typecheck, test, and build both packages.

## [0.1.0] - 2026-12-02

### Added

- Core engine that parses JavaScript and TypeScript and runs rules against a
  single-file AST.
- Ten rules: `no-hardcoded-secrets`, `no-eval`, `no-sql-concatenation`,
  `no-unsanitized-html`, `no-loose-equality`, `no-floating-promises`,
  `no-empty-catch`, `no-console-log`, `no-unused-variables`, and
  `no-complex-functions`.
- `vigil analyze` command with terminal, JSON, and SARIF reporters, and an exit
  code driven by a configurable fail threshold.
- Configuration through `vigil.config.json`: enable or disable rules, override
  severities, and ignore paths.

[Unreleased]: https://github.com/Sagudelo01/vigil/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Sagudelo01/vigil/releases/tag/v0.1.0
