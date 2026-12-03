# Contributing

Thanks for taking the time to contribute. This document explains how to set up
the project, the conventions it follows, and how to add a rule.

## Setup

```bash
pnpm install
pnpm build
```

Useful scripts:

- `pnpm test` runs the unit tests.
- `pnpm test:coverage` runs them with coverage. Coverage must stay at or above
  80 percent.
- `pnpm lint` and `pnpm typecheck` check code quality and types.
- `pnpm format` applies Prettier.

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org).
`commitlint` enforces this on every commit through a Git hook. Examples:

```
feat(rules): add no-unsafe-regex rule
fix(engine): report the correct column for binary expressions
docs: document the sarif reporter
```

Keep each commit focused on a single change.

## Adding a rule

1. Create `src/rules/<rule-id>.ts` that exports a `Rule`. Give it an id, a
   severity, a description, a message, and a `check` function that walks the
   AST and calls `context.report`.
2. Register it in `src/rules/index.ts`.
3. Add fixtures under `tests/fixtures/<rule-id>/` with a `good` and a `bad`
   sample, and a test in `tests/rules/<rule-id>.test.ts`.
4. Document the rule in the table in `README.md`.

A rule should be conservative: prefer missing an ambiguous case over reporting
a false positive.

## Pull requests

Before opening a pull request, make sure `pnpm lint`, `pnpm typecheck`, and
`pnpm test:coverage` all pass. Describe the change and link any related issue.
