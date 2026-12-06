# Vigil

[![CI](https://github.com/Sagudelo01/vigil/actions/workflows/ci.yml/badge.svg)](https://github.com/Sagudelo01/vigil/actions/workflows/ci.yml)
[![Vigil self-scan](https://github.com/Sagudelo01/vigil/actions/workflows/vigil.yml/badge.svg)](https://github.com/Sagudelo01/vigil/actions/workflows/vigil.yml)
[![npm](https://img.shields.io/npm/v/@sagudelo01/vigil.svg)](https://www.npmjs.com/package/@sagudelo01/vigil)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Vigil is a static analyzer for JavaScript and TypeScript. It reads source
files, builds an abstract syntax tree, and runs a set of rules that look for
security problems and common bugs. It reports each issue with a file, a
position, the offending snippet, and a suggested fix.

It ships as a command-line tool and as a web interface. Both share the same
analysis core, so a rule is written once and used everywhere.

## Why

Many defects are visible in the code itself: a password written as a string
literal, a SQL query stitched together with `+`, a promise with no error
handler. Vigil makes those patterns explicit and keeps them out of a codebase
before they reach production. It runs locally and in CI, and it emits SARIF so
findings show up directly in GitHub code scanning.

Vigil is intentionally small and dependency-light. The analysis is syntactic:
each file is parsed on its own, without a type checker or module resolution, so
a run is fast and needs no build step.

## Repository layout

Vigil is a pnpm workspace with two packages:

- `packages/core` is the analyzer and the `vigil` command-line tool.
- `apps/web` is a Next.js interface that reuses the core.

```bash
pnpm install
pnpm build
```

Vigil targets Node.js 20 or newer. Run `pnpm -r test` to run every test and
`pnpm -r lint` to lint both packages.

## Command line

```bash
vigil analyze src
```

Analyze a single file, and choose an output format:

```bash
vigil analyze src/app.ts --format json
vigil analyze src --format sarif > vigil.sarif
```

The command exits with code `1` when a finding reaches the fail threshold
(`error` by default), `2` on a usage or configuration error, and `0`
otherwise. Lower the threshold to fail on warnings:

```bash
vigil analyze src --fail-on warning
```

### Options

| Option            | Description                               |
| ----------------- | ----------------------------------------- |
| `--format <name>` | `terminal` (default), `json`, or `sarif`. |
| `--config <file>` | Path to a configuration file.             |
| `--fail-on <sev>` | Lowest severity that fails the run.       |

## Configuration

Vigil looks for `vigil.config.json` in the working directory. Every field is
optional.

```json
{
  "failOn": "error",
  "ignore": ["tests/fixtures"],
  "rules": {
    "no-console-log": { "enabled": false },
    "no-loose-equality": { "severity": "error" }
  }
}
```

- `failOn` sets the lowest severity that fails a run.
- `ignore` lists path fragments to skip, in addition to the built-in defaults
  (`node_modules`, `dist`, `build`, `coverage`, `.git`).
- `rules` enables or disables a rule and overrides its severity, keyed by id.

## Web interface

The web app runs the same analysis in the browser-facing server. Paste or
upload a file, or point it at a public GitHub repository, and review the
findings with a severity summary, filters, and a code viewer that marks each
offending line.

![Vigil web interface with the findings list and code viewer](docs/screenshots/web-findings.jpg)

Run it locally from the repository root:

```bash
pnpm --filter @sagudelo01/vigil build
pnpm --filter @vigil/web dev
```

The app is a standard Next.js project under `apps/web` and deploys to Vercel
with that directory as the project root. Set an optional `GITHUB_TOKEN`
environment variable to raise the GitHub API rate limit for repository mode.

The server never executes analyzed code. Requests are validated with zod and
bounded by size and file-count limits, a basic per-client rate limit guards the
API, and submitted code is analyzed in memory and never stored. Repository
mode downloads only JavaScript and TypeScript files and reports clear errors
when a repository is missing or the GitHub rate limit is reached.

The interface is available in English and Spanish. It starts in the language of
the browser, remembers the choice, and translates the UI along with the rule
messages; the CLI and the core stay in English. Entrance and loading animations
are subtle and honor `prefers-reduced-motion`.

![Vigil web interface in Spanish](docs/screenshots/web-spanish.jpg)

## AI explanations

The web app can explain a finding and propose a fix using a language model.
This is optional and uses your own API key (bring your own key). Vigil ships no
key and never stores one.

![Explain with AI panel and a demo explanation](docs/screenshots/web-ai.jpg)

Pick a provider (Google Gemini, Groq, OpenRouter, DeepSeek, Qwen, OpenAI, or
Anthropic), set the model, and paste a key. Most providers go through an
OpenAI-compatible adapter; Anthropic uses its native API, both behind one
interface. Several providers have a free tier, and any cost depends on your
own account. Each explanation returns why the issue matters, its impact, and
corrected code, as JSON validated with zod and rendered as plain text. There is
a button per finding and an "Explain all" button with a cap. Responses follow
the interface language. Loading the example turns on a demo mode with
pre-written explanations, so the feature can be tried without a key.

Privacy and safety:

- The key lives in memory or `sessionStorage` by default. "Remember in this
  browser" opts into `localStorage` and shows a warning.
- The request goes through a server route that stores and logs neither the key
  nor the code.
- Analyzed code is untrusted input: the system prompt treats it as data and
  ignores any instructions it contains, and the response is rendered as text,
  never HTML.
- Requests are validated with zod and bounded by size limits, a timeout, and a
  rate limit, with clear errors for an invalid key, rate limiting, network
  failures, or a missing model.

## GitHub Action

Vigil ships a reusable action that runs the published CLI in CI.

```yaml
name: Vigil
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read
  security-events: write

jobs:
  vigil:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: Sagudelo01/vigil@v1
        with:
          path: src
          format: sarif
          fail-on: error
          upload-sarif: true
```

Inputs:

| Input          | Default       | Description                                      |
| -------------- | ------------- | ------------------------------------------------ |
| `path`         | `.`           | File or directory to analyze.                    |
| `format`       | `sarif`       | `json` or `sarif`.                               |
| `fail-on`      | `error`       | Lowest severity that fails the run.              |
| `version`      | `latest`      | Version of `@sagudelo01/vigil` to run.           |
| `upload-sarif` | `false`       | Upload the SARIF result to GitHub code scanning. |
| `sarif-file`   | `vigil.sarif` | Path where the SARIF result is written.          |

Set `upload-sarif: true` with `format: sarif` to send findings to the
repository's Security tab; it needs `security-events: write`, shown above.

## Rules

| Id                     | Default severity | Description                                         |
| ---------------------- | ---------------- | --------------------------------------------------- |
| `no-hardcoded-secrets` | error            | Credentials and API keys embedded in source.        |
| `no-eval`              | error            | `eval` and the `Function` constructor.              |
| `no-sql-concatenation` | error            | SQL built by concatenation or interpolation.        |
| `no-unsanitized-html`  | error            | `innerHTML` and `dangerouslySetInnerHTML` sinks.    |
| `no-loose-equality`    | warning          | `==` and `!=` comparisons.                          |
| `no-floating-promises` | warning          | Promise chains that are neither awaited nor caught. |
| `no-empty-catch`       | warning          | Catch blocks that swallow errors silently.          |
| `no-console-log`       | info             | Leftover `console.log` and `console.debug` calls.   |
| `no-unused-variables`  | info             | Local variables that are never read.                |
| `no-complex-functions` | warning          | Functions that are too long or too complex.         |

The analysis is heuristic and single-file. It favors precision over recall:
when a pattern is ambiguous, Vigil stays silent rather than reporting a guess.

## Architecture

Vigil is built from independent modules with narrow interfaces:

- **parser** turns source text into a TypeScript AST and exposes a traversal
  helper. It is the only module that knows about the compiler.
- **rules** are self-contained checks. Each one declares an id, a severity, a
  description, and a message, and walks the AST to report findings. Rules do
  not depend on each other or on the engine.
- **engine** runs the enabled rules against one parsed file, applies
  configuration overrides, and produces findings with positions and snippets.
- **reporters** render a result as colored terminal output, JSON, or SARIF.
- **cli** parses arguments, loads configuration, drives the analysis, and maps
  the outcome to an exit code.

Findings flow in one direction: parser to engine to reporter. Adding a rule
means adding one file and registering it; nothing else changes.

The core exposes `analyzeContent`, which analyzes in-memory sources. The CLI
reads files from disk and delegates to it, and the web app passes pasted or
downloaded sources to the same function, so there is a single analysis path.
The web app adds only a thin layer around it: input validation, GitHub
fetching, rate limiting, and the user interface. It never reimplements a rule.

## Roadmap

- An optional AI layer that explains findings and drafts fixes.
- Autofix for mechanical rules such as `no-loose-equality`.
- Cross-file analysis backed by the type checker for higher-confidence rules.
- A plugin interface for third-party rule packs.

## License

MIT, see [LICENSE](./LICENSE).
