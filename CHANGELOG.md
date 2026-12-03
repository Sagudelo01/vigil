# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
