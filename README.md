# Vigil

[![CI](https://github.com/Sagudelo01/vigil/actions/workflows/ci.yml/badge.svg)](https://github.com/Sagudelo01/vigil/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Vigil is a static analyzer for JavaScript and TypeScript. It reads source
files, builds an abstract syntax tree, and runs a set of rules that look for
security problems and common bugs. It reports each issue with a file, a
position, the offending snippet, and a suggested fix.

## Why

Many defects are visible in the code itself: a password written as a string
literal, a SQL query stitched together with `+`, a promise with no error
handler. Vigil makes those patterns explicit and keeps them out of a codebase
before they reach production. It runs locally and in CI, and it emits SARIF so
findings show up directly in GitHub code scanning.

Vigil is intentionally small and dependency-light. The analysis is syntactic:
each file is parsed on its own, without a type checker or module resolution, so
a run is fast and needs no build step.

## Installation

Vigil targets Node.js 20 or newer and uses pnpm.

```bash
pnpm add -D vigil
```

To work on Vigil itself:

```bash
pnpm install
pnpm build
```

## Usage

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

## Roadmap

- An optional AI layer that explains findings and drafts fixes.
- Autofix for mechanical rules such as `no-loose-equality`.
- Cross-file analysis backed by the type checker for higher-confidence rules.
- A plugin interface for third-party rule packs.

## License

MIT, see [LICENSE](./LICENSE).
