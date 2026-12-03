import type { Reporter, ReportFormat } from './types.js';
import { createTerminalReporter } from './terminal.js';
import { createJsonReporter } from './json.js';
import { createSarifReporter } from './sarif.js';

export type { Reporter, ReportFormat } from './types.js';
export { createTerminalReporter } from './terminal.js';
export { createJsonReporter } from './json.js';
export { createSarifReporter } from './sarif.js';

/** Returns the reporter for a format, defaulting to terminal output. */
export function createReporter(format: ReportFormat, cwd: string = process.cwd()): Reporter {
  switch (format) {
    case 'json':
      return createJsonReporter();
    case 'sarif':
      return createSarifReporter(cwd);
    case 'terminal':
    default:
      return createTerminalReporter(cwd);
  }
}
