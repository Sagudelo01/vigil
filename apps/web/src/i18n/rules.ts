import type { Finding } from '@sagudelo01/vigil';
import type { Lang } from './dictionary';

interface RuleText {
  message: string;
  suggestion?: string;
}

/**
 * Spanish text for each rule, keyed by rule id. English findings keep the
 * core's own message so dynamic detail (a variable name, a complexity
 * score) is preserved; Spanish uses these fixed translations.
 */
const RULE_ES: Record<string, RuleText> = {
  'no-hardcoded-secrets': {
    message:
      'Secreto escrito en el código. Cárgalo desde una variable de entorno o un gestor de secretos.',
  },
  'no-eval': {
    message:
      'Evita eval y el constructor Function: ejecutan código arbitrario y permiten inyección.',
    suggestion: 'Procesa la entrada o usa una alternativa segura y explícita.',
  },
  'no-sql-concatenation': {
    message:
      'SQL construido con entrada no confiable. Usa consultas parametrizadas o sentencias preparadas.',
  },
  'no-unsanitized-html': {
    message:
      'Inserción de HTML sin sanear. Sanea el valor o renderízalo como texto para evitar XSS.',
  },
  'no-loose-equality': {
    message: 'Usa === o !== para evitar la coerción de tipos.',
    suggestion: 'Reemplaza == por === (o != por !==).',
  },
  'no-floating-promises': {
    message: 'Promesa sin gestionar: usa await o añade un .catch para manejar los rechazos.',
  },
  'no-empty-catch': {
    message: 'Un catch vacío oculta el error. Manéjalo, relánzalo o registra por qué se ignora.',
  },
  'no-console-log': {
    message: 'Llamada a console olvidada. Elimínala o usa un logger configurable.',
  },
  'no-unused-variables': {
    message: 'Variable sin usar. Elimínala o prefíjala con un guion bajo si es intencional.',
  },
  'no-complex-functions': {
    message: 'La función es demasiado compleja. Divídela en funciones más pequeñas y enfocadas.',
  },
};

/** Returns the message and suggestion for a finding in the active language. */
export function translateFinding(finding: Finding, lang: Lang): RuleText {
  if (lang === 'es') {
    const translated = RULE_ES[finding.ruleId];
    if (translated) return translated;
  }
  return finding.suggestion !== undefined
    ? { message: finding.message, suggestion: finding.suggestion }
    : { message: finding.message };
}
