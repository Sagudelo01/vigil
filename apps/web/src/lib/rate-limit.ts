import { LIMITS } from './limits';

interface Window {
  count: number;
  start: number;
}

const windows = new Map<string, Window>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterMs: number;
}

/**
 * A fixed-window limiter kept in process memory. It is a basic guard
 * against bursts, not a distributed quota: on a serverless platform each
 * instance keeps its own counters, so treat it as best effort.
 */
export function checkRateLimit(
  key: string,
  now: number = Date.now(),
  limit: number = LIMITS.rateLimit,
  windowMs: number = LIMITS.rateWindowMs,
): RateLimitResult {
  const current = windows.get(key);

  if (!current || now - current.start >= windowMs) {
    windows.set(key, { count: 1, start: now });
    return { ok: true, remaining: limit - 1, retryAfterMs: 0 };
  }

  current.count += 1;
  if (current.count > limit) {
    return { ok: false, remaining: 0, retryAfterMs: windowMs - (now - current.start) };
  }
  return { ok: true, remaining: limit - current.count, retryAfterMs: 0 };
}

/** Clears all counters. Intended for tests. */
export function resetRateLimits(): void {
  windows.clear();
}
