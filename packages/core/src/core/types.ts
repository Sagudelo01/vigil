import type ts from 'typescript';

export type Severity = 'error' | 'warning' | 'info';

/** A single issue found in a source file. Positions are 1-based. */
export interface Finding {
  ruleId: string;
  severity: Severity;
  message: string;
  file: string;
  line: number;
  column: number;
  snippet: string;
  suggestion?: string;
}

/** Options accepted when a rule reports a finding. */
export interface ReportOptions {
  /** Overrides the rule's default message. */
  message?: string;
  /** How to fix the issue. */
  suggestion?: string;
}

/**
 * Passed to a rule while it analyzes one file. The rule walks
 * `sourceFile` and calls `report` for each issue it detects.
 */
export interface RuleContext {
  readonly filePath: string;
  readonly sourceFile: ts.SourceFile;
  report(node: ts.Node, options?: ReportOptions): void;
}

/**
 * A rule is a self-contained check. It owns its traversal of the AST,
 * which keeps rules independent from the engine and from each other.
 */
export interface Rule {
  readonly id: string;
  readonly severity: Severity;
  readonly description: string;
  readonly message: string;
  check(context: RuleContext): void;
}

/** Per-rule overrides read from the configuration file. */
export interface RuleSetting {
  enabled?: boolean;
  severity?: Severity;
}

export interface VigilConfig {
  /** Keyed by rule id. */
  rules?: Record<string, RuleSetting>;
  /** Glob-like path fragments to skip. */
  ignore?: string[];
  /** Highest severity that still exits with code 0. */
  failOn?: Severity;
}
