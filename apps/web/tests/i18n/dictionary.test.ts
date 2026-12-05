import { describe, expect, it } from 'vitest';
import { en, es } from '@/i18n/dictionary';

function shape(value: unknown): unknown {
  if (typeof value === 'function') return 'fn';
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .map(([key, val]) => [key, shape(val)])
        .sort(),
    );
  }
  return typeof value;
}

describe('dictionaries', () => {
  it('expose the same keys and value shapes in both languages', () => {
    expect(shape(es)).toEqual(shape(en));
  });

  it('render parameterized strings', () => {
    expect(en.results.clean(3)).toContain('3');
    expect(es.results.clean(3)).toContain('3');
    expect(es.form.repoHelp(40)).toContain('40');
  });

  it('translate severity labels to Spanish', () => {
    expect(es.severity.warning).toBe('advertencia');
    expect(en.severity.warning).toBe('warning');
  });
});
