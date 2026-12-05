import type { GithubErrorCode } from '@/lib/github';
import type { AiErrorCode } from '@/lib/ai/errors';

export type Lang = 'en' | 'es';

export interface UiDict {
  langName: string;
  header: { title: string; description: string };
  nav: { paste: string; github: string };
  form: {
    fileName: string;
    upload: string;
    loadExample: string;
    codeLabel: string;
    codePlaceholder: string;
    repoLabel: string;
    repoHelp: (files: number) => string;
  };
  action: { analyze: string; analyzing: string };
  errors: {
    uploadType: string;
    uploadSize: string;
    network: string;
    generic: string;
    byCode: Record<GithubErrorCode | 'rate_limited', string>;
  };
  stats: { files: string; errors: string; warnings: string; info: string };
  results: {
    clean: (files: number) => string;
    filterSeverity: string;
    rule: string;
    allRules: string;
    noMatch: string;
    loading: string;
  };
  severity: { error: string; warning: string; info: string };
  finding: { fix: string };
  footer: string;
  theme: { toLight: string; toDark: string; aria: (target: string) => string };
  language: { label: string };
  ai: {
    panelTitle: string;
    notice: string;
    provider: string;
    model: string;
    apiKey: string;
    apiKeyPlaceholder: string;
    getKey: string;
    remember: string;
    rememberWarning: string;
    freeTier: string;
    explain: string;
    explaining: string;
    explainAll: string;
    needKey: string;
    why: string;
    impact: string;
    fix: string;
    copy: string;
    copied: string;
    demoBadge: string;
    errorGeneric: string;
    errors: Record<AiErrorCode, string>;
  };
}

export const en: UiDict = {
  langName: 'English',
  header: {
    title: 'Vigil',
    description:
      'Static analysis for JavaScript and TypeScript. Review security and bug findings without running the code.',
  },
  nav: { paste: 'Paste or upload', github: 'GitHub repository' },
  form: {
    fileName: 'File name',
    upload: 'Upload file',
    loadExample: 'Load example',
    codeLabel: 'Source code',
    codePlaceholder: 'Paste JavaScript or TypeScript here',
    repoLabel: 'Public repository URL',
    repoHelp: (files) =>
      `Up to ${files} JavaScript and TypeScript files are downloaded and analyzed. The code is never run or stored.`,
  },
  action: { analyze: 'Analyze', analyzing: 'Analyzing…' },
  errors: {
    uploadType: 'Upload a JavaScript or TypeScript file.',
    uploadSize: 'That file is larger than the size limit.',
    network: 'Could not reach the analyzer. Try again.',
    generic: 'Something went wrong.',
    byCode: {
      invalid_url: 'That does not look like a GitHub repository URL.',
      not_found: 'Repository or branch not found.',
      rate_limited: 'GitHub rate limit reached. Try again later.',
      empty: 'No JavaScript or TypeScript files were found in that repository.',
      too_large: 'That repository is too large to analyze.',
      network: 'Could not reach GitHub. Try again.',
    },
  },
  stats: { files: 'Files', errors: 'Errors', warnings: 'Warnings', info: 'Info' },
  results: {
    clean: (files) => `No issues found across ${files} file(s).`,
    filterSeverity: 'Filter by severity',
    rule: 'Rule',
    allRules: 'All rules',
    noMatch: 'No findings match the current filters.',
    loading: 'Analyzing your code…',
  },
  severity: { error: 'error', warning: 'warning', info: 'info' },
  finding: { fix: 'Fix' },
  footer:
    'Analysis is syntactic and runs on the server. Submitted code is analyzed in memory and never stored or executed.',
  theme: { toLight: 'Light', toDark: 'Dark', aria: (target) => `Switch to ${target} theme` },
  language: { label: 'Language' },
  ai: {
    panelTitle: 'Explain with AI',
    notice:
      'Optional. AI explanations use your own API key (bring your own key). Several providers have a free tier; any cost depends on your account. Vigil never stores your key.',
    provider: 'Provider',
    model: 'Model',
    apiKey: 'API key',
    apiKeyPlaceholder: 'Paste your API key',
    getKey: 'Get a key',
    remember: 'Remember in this browser',
    rememberWarning: "Stored in this browser's localStorage. Avoid it on shared devices.",
    freeTier: 'free tier',
    explain: 'Explain',
    explaining: 'Explaining…',
    explainAll: 'Explain all',
    needKey: 'Enter an API key in the panel above to explain findings.',
    why: 'Why',
    impact: 'Impact',
    fix: 'Suggested fix',
    copy: 'Copy',
    copied: 'Copied',
    demoBadge: 'demo',
    errorGeneric: 'Could not get an explanation.',
    errors: {
      invalid_key: 'The API key was rejected. Check it and try again.',
      rate_limited: 'Rate limit reached. Wait a moment and try again.',
      not_found: 'The model was not found. Check the model name.',
      timeout: 'The model took too long to respond.',
      network: 'Could not reach the model provider.',
      bad_response: 'The model returned an unexpected response.',
      provider_error: 'The provider returned an error.',
    },
  },
};

export const es: UiDict = {
  langName: 'Español',
  header: {
    title: 'Vigil',
    description:
      'Análisis estático para JavaScript y TypeScript. Revisa hallazgos de seguridad y errores sin ejecutar el código.',
  },
  nav: { paste: 'Pegar o subir', github: 'Repositorio de GitHub' },
  form: {
    fileName: 'Nombre de archivo',
    upload: 'Subir archivo',
    loadExample: 'Cargar ejemplo',
    codeLabel: 'Código fuente',
    codePlaceholder: 'Pega JavaScript o TypeScript aquí',
    repoLabel: 'URL de repositorio público',
    repoHelp: (files) =>
      `Se descargan y analizan hasta ${files} archivos JavaScript y TypeScript. El código nunca se ejecuta ni se guarda.`,
  },
  action: { analyze: 'Analizar', analyzing: 'Analizando…' },
  errors: {
    uploadType: 'Sube un archivo JavaScript o TypeScript.',
    uploadSize: 'El archivo supera el límite de tamaño.',
    network: 'No se pudo contactar al analizador. Inténtalo de nuevo.',
    generic: 'Algo salió mal.',
    byCode: {
      invalid_url: 'No parece la URL de un repositorio de GitHub.',
      not_found: 'No se encontró el repositorio o la rama.',
      rate_limited: 'Se alcanzó el límite de la API de GitHub. Inténtalo más tarde.',
      empty: 'No se encontraron archivos JavaScript o TypeScript en ese repositorio.',
      too_large: 'Ese repositorio es demasiado grande para analizarlo.',
      network: 'No se pudo contactar con GitHub. Inténtalo de nuevo.',
    },
  },
  stats: { files: 'Archivos', errors: 'Errores', warnings: 'Advertencias', info: 'Info' },
  results: {
    clean: (files) => `Sin problemas en ${files} archivo(s).`,
    filterSeverity: 'Filtrar por gravedad',
    rule: 'Regla',
    allRules: 'Todas las reglas',
    noMatch: 'Ningún hallazgo coincide con los filtros.',
    loading: 'Analizando tu código…',
  },
  severity: { error: 'error', warning: 'advertencia', info: 'info' },
  finding: { fix: 'Solución' },
  footer:
    'El análisis es sintáctico y se ejecuta en el servidor. El código enviado se analiza en memoria y nunca se guarda ni se ejecuta.',
  theme: { toLight: 'Claro', toDark: 'Oscuro', aria: (target) => `Cambiar al tema ${target}` },
  language: { label: 'Idioma' },
  ai: {
    panelTitle: 'Explicar con IA',
    notice:
      'Opcional. Las explicaciones con IA usan tu propia clave de API (BYOK). Varios proveedores tienen capa gratuita; el costo, si lo hay, depende de tu cuenta. Vigil nunca guarda tu clave.',
    provider: 'Proveedor',
    model: 'Modelo',
    apiKey: 'Clave de API',
    apiKeyPlaceholder: 'Pega tu clave de API',
    getKey: 'Obtener una clave',
    remember: 'Recordar en este navegador',
    rememberWarning:
      'Se guarda en el localStorage de este navegador. Evítalo en equipos compartidos.',
    freeTier: 'capa gratuita',
    explain: 'Explicar',
    explaining: 'Explicando…',
    explainAll: 'Explicar todos',
    needKey: 'Introduce una clave de API en el panel de arriba para explicar hallazgos.',
    why: 'Por qué',
    impact: 'Impacto',
    fix: 'Corrección sugerida',
    copy: 'Copiar',
    copied: 'Copiado',
    demoBadge: 'demo',
    errorGeneric: 'No se pudo obtener la explicación.',
    errors: {
      invalid_key: 'La clave de API fue rechazada. Revísala e inténtalo de nuevo.',
      rate_limited: 'Se alcanzó el límite de peticiones. Espera un momento e inténtalo de nuevo.',
      not_found: 'No se encontró el modelo. Revisa el nombre del modelo.',
      timeout: 'El modelo tardó demasiado en responder.',
      network: 'No se pudo contactar con el proveedor del modelo.',
      bad_response: 'El modelo devolvió una respuesta inesperada.',
      provider_error: 'El proveedor devolvió un error.',
    },
  },
};

export const DICTIONARIES: Record<Lang, UiDict> = { en, es };
