import { Command } from 'commander';
import type { ReportFormat } from '../reporters/types.js';
import type { Severity } from '../core/types.js';
import { runAnalyze, EXIT_ERROR, type CliIo } from './run.js';

export interface ProgramHandle {
  program: Command;
  /** Exit code of the last command run, available after parsing. */
  getExitCode: () => number;
}

export function buildProgram(io: CliIo): ProgramHandle {
  const program = new Command();
  let exitCode = 0;

  program
    .name('vigil')
    .description('Static analysis for JavaScript and TypeScript focused on security and bugs.')
    .version('0.1.0');

  program
    .command('analyze')
    .description('Analyze a file or directory for security and bug patterns.')
    .argument('<path>', 'file or directory to analyze')
    .option('-f, --format <format>', 'output format: terminal, json, or sarif', 'terminal')
    .option('-c, --config <file>', 'path to a configuration file')
    .option('--fail-on <severity>', 'lowest severity that fails the run: error, warning, info')
    .action((path: string, options: { format: string; config?: string; failOn?: string }) => {
      exitCode = runAnalyze(
        path,
        {
          format: options.format as ReportFormat,
          ...(options.config !== undefined ? { config: options.config } : {}),
          ...(options.failOn !== undefined ? { failOn: options.failOn as Severity } : {}),
        },
        io,
      );
    });

  return { program, getExitCode: () => exitCode };
}

const io: CliIo = {
  cwd: process.cwd(),
  stdout: (text) => process.stdout.write(`${text}\n`),
  stderr: (text) => process.stderr.write(`${text}\n`),
};

const { program, getExitCode } = buildProgram(io);

try {
  program.parse(process.argv);
  process.exit(getExitCode());
} catch {
  process.exit(EXIT_ERROR);
}
