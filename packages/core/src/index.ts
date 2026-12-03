export type {
  Finding,
  Rule,
  RuleContext,
  ReportOptions,
  Severity,
  VigilConfig,
  RuleSetting,
} from './core/types.js';
export { analyze, analyzeContent, hasFailures } from './core/analyzer.js';
export type { AnalyzeOptions, AnalysisResult, SourceInput } from './core/analyzer.js';
export { analyzeSource } from './core/engine.js';
export { loadConfig, resolveIgnore, ConfigError, CONFIG_FILENAME } from './core/config.js';
export { parse, walk } from './parser/parser.js';
export { rules } from './rules/index.js';
export { createReporter } from './reporters/index.js';
export type { Reporter, ReportFormat } from './reporters/types.js';
