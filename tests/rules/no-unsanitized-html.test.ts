import { describe, expect, it } from 'vitest';
import { noUnsanitizedHtml } from '../../src/rules/no-unsanitized-html.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-unsanitized-html', () => {
  it('flags dynamic innerHTML and dangerouslySetInnerHTML', () => {
    expect(runRuleOnFixture(noUnsanitizedHtml, 'no-unsanitized-html/bad.tsx')).toHaveLength(2);
  });

  it('allows textContent and static markup', () => {
    expect(runRuleOnFixture(noUnsanitizedHtml, 'no-unsanitized-html/good.tsx')).toHaveLength(0);
  });

  it('allows a string literal assigned to innerHTML', () => {
    expect(runRule(noUnsanitizedHtml, "el.innerHTML = '<b>ok</b>';")).toHaveLength(0);
  });
});
