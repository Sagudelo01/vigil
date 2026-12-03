/** Hard limits that bound every request. They cap work and memory and
 * keep a single analysis cheap. The GitHub mode is stricter because it
 * fans out to many files. */
export const LIMITS = {
  /** Largest single source accepted, in bytes. */
  maxFileBytes: 200_000,
  /** Largest combined payload across all files, in bytes. */
  maxTotalBytes: 1_500_000,
  /** Most files analyzed in one request. */
  maxFiles: 40,
  /** Requests allowed per client within the window. */
  rateLimit: 20,
  /** Rate-limit window, in milliseconds. */
  rateWindowMs: 60_000,
} as const;

export const SOURCE_EXTENSIONS = [
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
] as const;

export function hasSourceExtension(path: string): boolean {
  const ext = path.slice(path.lastIndexOf('.')).toLowerCase();
  return (SOURCE_EXTENSIONS as readonly string[]).includes(ext);
}
