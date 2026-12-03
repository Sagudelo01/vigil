import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SUPPORTED_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
]);

function hasSupportedExtension(filePath: string): boolean {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  return SUPPORTED_EXTENSIONS.has(ext);
}

function isIgnored(path: string, ignore: readonly string[]): boolean {
  const normalized = path.split('\\').join('/');
  return ignore.some((fragment) => fragment.length > 0 && normalized.includes(fragment));
}

/**
 * Returns every supported source file under `target`. `target` may be a
 * single file or a directory, which is scanned recursively. Paths whose
 * text contains any `ignore` fragment are skipped.
 */
export function collectFiles(target: string, ignore: readonly string[] = []): string[] {
  const stats = statSync(target);

  if (stats.isFile()) {
    return hasSupportedExtension(target) && !isIgnored(target, ignore) ? [target] : [];
  }

  const found: string[] = [];
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    const entryPath = join(target, entry.name);
    if (isIgnored(entryPath, ignore)) continue;

    if (entry.isDirectory()) {
      found.push(...collectFiles(entryPath, ignore));
    } else if (entry.isFile() && hasSupportedExtension(entryPath)) {
      found.push(entryPath);
    }
  }
  return found;
}
