import { describe, expect, it } from 'vitest';
import { analyzeRequestSchema } from '@/lib/schema';
import { LIMITS } from '@/lib/limits';

describe('analyzeRequestSchema', () => {
  it('accepts content with a default file name', () => {
    const parsed = analyzeRequestSchema.safeParse({ mode: 'content', code: 'const a = 1;' });
    expect(parsed.success).toBe(true);
    if (parsed.success && parsed.data.mode === 'content') {
      expect(parsed.data.filename).toBe('input.ts');
    }
  });

  it('rejects empty code', () => {
    const parsed = analyzeRequestSchema.safeParse({ mode: 'content', code: '' });
    expect(parsed.success).toBe(false);
  });

  it('rejects code over the size limit', () => {
    const code = 'a'.repeat(LIMITS.maxFileBytes + 1);
    const parsed = analyzeRequestSchema.safeParse({ mode: 'content', code });
    expect(parsed.success).toBe(false);
  });

  it('rejects a non-source file name', () => {
    const parsed = analyzeRequestSchema.safeParse({
      mode: 'content',
      code: 'x',
      filename: 'notes.txt',
    });
    expect(parsed.success).toBe(false);
  });

  it('accepts a github url', () => {
    const parsed = analyzeRequestSchema.safeParse({
      mode: 'github',
      url: 'https://github.com/owner/repo',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects an unknown mode', () => {
    expect(analyzeRequestSchema.safeParse({ mode: 'other', code: 'x' }).success).toBe(false);
  });
});
