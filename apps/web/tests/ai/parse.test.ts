import { describe, expect, it } from 'vitest';
import { parseExplanation } from '@/lib/ai/parse';
import { AiError } from '@/lib/ai/errors';

const valid = { why: 'because', impact: 'risk', fixedCode: 'const a = 1;' };

describe('parseExplanation', () => {
  it('parses a clean JSON object', () => {
    expect(parseExplanation(JSON.stringify(valid))).toEqual(valid);
  });

  it('extracts JSON wrapped in markdown fences and prose', () => {
    const raw = 'Here is the result:\n```json\n' + JSON.stringify(valid) + '\n```\nThanks!';
    expect(parseExplanation(raw)).toEqual(valid);
  });

  it('handles braces inside strings', () => {
    const withBraces = { ...valid, fixedCode: 'const o = { a: 1 };' };
    expect(parseExplanation(`noise ${JSON.stringify(withBraces)} tail`)).toEqual(withBraces);
  });

  it('throws when there is no JSON', () => {
    expect(() => parseExplanation('no json here')).toThrow(AiError);
  });

  it('throws when required fields are missing', () => {
    expect(() => parseExplanation(JSON.stringify({ why: 'x' }))).toThrow(/required fields/);
  });
});
