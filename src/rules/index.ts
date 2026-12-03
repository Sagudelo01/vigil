import type { Rule } from '../core/types.js';
import { noHardcodedSecrets } from './no-hardcoded-secrets.js';
import { noEval } from './no-eval.js';
import { noSqlConcatenation } from './no-sql-concatenation.js';
import { noUnsanitizedHtml } from './no-unsanitized-html.js';
import { noLooseEquality } from './no-loose-equality.js';
import { noFloatingPromises } from './no-floating-promises.js';
import { noEmptyCatch } from './no-empty-catch.js';
import { noConsoleLog } from './no-console-log.js';
import { noUnusedVariables } from './no-unused-variables.js';
import { noComplexFunctions } from './no-complex-functions.js';

/** Every rule shipped with Vigil, in a stable order. */
export const rules: readonly Rule[] = [
  noHardcodedSecrets,
  noEval,
  noSqlConcatenation,
  noUnsanitizedHtml,
  noLooseEquality,
  noFloatingPromises,
  noEmptyCatch,
  noConsoleLog,
  noUnusedVariables,
  noComplexFunctions,
];

export {
  noHardcodedSecrets,
  noEval,
  noSqlConcatenation,
  noUnsanitizedHtml,
  noLooseEquality,
  noFloatingPromises,
  noEmptyCatch,
  noConsoleLog,
  noUnusedVariables,
  noComplexFunctions,
};
