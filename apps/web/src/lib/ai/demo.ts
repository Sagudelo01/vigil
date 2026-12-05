import type { Lang } from '@/i18n';
import type { Explanation } from './schema';

type DemoEntry = Record<Lang, Explanation>;

/**
 * Pre-written explanations for the rules in the built-in example, so the
 * AI panel can be demonstrated without an API key.
 */
const DEMO: Record<string, DemoEntry> = {
  'no-hardcoded-secrets': {
    en: {
      why: 'The API key is written directly in the source, so anyone with access to the code can read it.',
      impact:
        'A leaked key can be used to run up charges or access data on your account until it is rotated.',
      fixedCode: 'const apiKey = process.env.API_KEY;',
    },
    es: {
      why: 'La clave de API está escrita directamente en el código, así que cualquiera con acceso al repositorio puede leerla.',
      impact:
        'Una clave filtrada puede generar costos o dar acceso a tus datos hasta que la rotes.',
      fixedCode: 'const apiKey = process.env.API_KEY;',
    },
  },
  'no-sql-concatenation': {
    en: {
      why: 'The query is built by concatenating user input, so input can change the SQL that runs.',
      impact: 'An attacker can inject SQL to read, modify, or delete data (SQL injection).',
      fixedCode: 'const rows = db.query("SELECT * FROM users WHERE id = ?", [id]);',
    },
    es: {
      why: 'La consulta se arma concatenando la entrada del usuario, así que esa entrada puede cambiar el SQL que se ejecuta.',
      impact: 'Un atacante puede inyectar SQL para leer, modificar o borrar datos (inyección SQL).',
      fixedCode: 'const rows = db.query("SELECT * FROM users WHERE id = ?", [id]);',
    },
  },
  'no-loose-equality': {
    en: {
      why: '== coerces its operands, so values of different types can compare as equal unexpectedly.',
      impact: 'Subtle bugs slip through, like treating 0, "" or "0" as equal in a guard.',
      fixedCode: 'if (id === null) return;',
    },
    es: {
      why: '== convierte los operandos, así que valores de distinto tipo pueden resultar iguales sin querer.',
      impact: 'Se cuelan errores sutiles, como tratar 0, "" o "0" como iguales en una condición.',
      fixedCode: 'if (id === null) return;',
    },
  },
  'no-floating-promises': {
    en: {
      why: 'The promise from db.query is neither awaited nor given a catch, so a rejection is unhandled.',
      impact: 'Errors are silently lost and the function may continue before the query finishes.',
      fixedCode: 'const rows = await db.query(query);\nrender(rows);',
    },
    es: {
      why: 'La promesa de db.query no se espera ni tiene catch, así que un rechazo queda sin manejar.',
      impact:
        'Los errores se pierden en silencio y la función puede seguir antes de que termine la consulta.',
      fixedCode: 'const rows = await db.query(query);\nrender(rows);',
    },
  },
  'no-unsanitized-html': {
    en: {
      why: 'Assigning untrusted data to innerHTML renders it as HTML instead of text.',
      impact: 'Malicious markup can run scripts in the page (cross-site scripting).',
      fixedCode: 'document.body.textContent = rows.join(",");',
    },
    es: {
      why: 'Asignar datos no confiables a innerHTML los renderiza como HTML en lugar de texto.',
      impact: 'Un marcado malicioso puede ejecutar scripts en la página (XSS).',
      fixedCode: 'document.body.textContent = rows.join(",");',
    },
  },
  'no-console-log': {
    en: {
      why: 'A leftover console.log ships debug output to production.',
      impact: 'It clutters logs and can leak internal data to anyone with console access.',
      fixedCode: '// removed the debug log',
    },
    es: {
      why: 'Un console.log olvidado envía salida de depuración a producción.',
      impact: 'Ensucia los registros y puede filtrar datos internos a quien vea la consola.',
      fixedCode: '// se eliminó el log de depuración',
    },
  },
  'no-unused-variables': {
    en: {
      why: 'The variable is declared but never read.',
      impact: 'Dead code is confusing to maintain and can hide mistakes.',
      fixedCode: '// removed the unused variable',
    },
    es: {
      why: 'La variable se declara pero nunca se usa.',
      impact: 'El código muerto confunde al mantener y puede ocultar errores.',
      fixedCode: '// se eliminó la variable sin usar',
    },
  },
};

export function getDemoExplanation(ruleId: string, lang: Lang): Explanation | null {
  return DEMO[ruleId]?.[lang] ?? null;
}
