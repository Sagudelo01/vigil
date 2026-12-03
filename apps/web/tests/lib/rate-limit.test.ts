import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, resetRateLimits } from '@/lib/rate-limit';

beforeEach(() => resetRateLimits());

describe('checkRateLimit', () => {
  it('allows requests up to the limit', () => {
    for (let i = 0; i < 3; i += 1) {
      expect(checkRateLimit('a', 1000, 3, 1000).ok).toBe(true);
    }
  });

  it('blocks once the limit is exceeded within the window', () => {
    for (let i = 0; i < 3; i += 1) checkRateLimit('b', 1000, 3, 1000);
    const blocked = checkRateLimit('b', 1200, 3, 1000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it('resets after the window elapses', () => {
    for (let i = 0; i < 3; i += 1) checkRateLimit('c', 1000, 3, 1000);
    expect(checkRateLimit('c', 2001, 3, 1000).ok).toBe(true);
  });

  it('tracks keys independently', () => {
    checkRateLimit('d', 1000, 1, 1000);
    expect(checkRateLimit('e', 1000, 1, 1000).ok).toBe(true);
  });
});
