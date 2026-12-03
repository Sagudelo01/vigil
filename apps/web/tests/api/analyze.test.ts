import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/analyze/route';
import { resetRateLimits } from '@/lib/rate-limit';
import { LIMITS } from '@/lib/limits';

let ipCounter = 0;

function request(body: unknown, ip?: string): Request {
  ipCounter += 1;
  return new Request('http://localhost/api/analyze', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip ?? `10.0.0.${ipCounter}`,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => resetRateLimits());
afterEach(() => vi.unstubAllGlobals());

describe('POST /api/analyze', () => {
  it('analyzes pasted content', async () => {
    const response = await POST(request({ mode: 'content', code: 'const x = eval(a);' }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.result.counts.error).toBeGreaterThanOrEqual(1);
    expect(body.rules.length).toBeGreaterThan(0);
  });

  it('echoes sources only for flagged files', async () => {
    const response = await POST(request({ mode: 'content', code: 'const x = eval(a);' }));
    const body = await response.json();
    expect(body.sources['input.ts']).toContain('eval');
  });

  it('rejects invalid input with 400', async () => {
    const response = await POST(request({ mode: 'content', code: '' }));
    expect(response.status).toBe(400);
  });

  it('rejects a non-JSON body with 400', async () => {
    const response = await POST(request('{ broken'));
    expect(response.status).toBe(400);
  });

  it('analyzes a github repository', async () => {
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/repos/owner/repo')) {
        return new Response(JSON.stringify({ default_branch: 'main' }), { status: 200 });
      }
      if (url.includes('/git/trees/')) {
        return new Response(JSON.stringify({ tree: [{ path: 'a.ts', type: 'blob', size: 18 }] }), {
          status: 200,
        });
      }
      return new Response('const x = eval(a);');
    });
    vi.stubGlobal('fetch', fetchMock);

    const response = await POST(request({ mode: 'github', url: 'https://github.com/owner/repo' }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.result.filesAnalyzed).toBe(1);
  });

  it('maps a missing repository to 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 404 })),
    );
    const response = await POST(
      request({ mode: 'github', url: 'https://github.com/owner/missing' }),
    );
    expect(response.status).toBe(404);
  });

  it('returns 429 once the rate limit is exceeded', async () => {
    const ip = '203.0.113.9';
    let last = 200;
    for (let i = 0; i <= LIMITS.rateLimit; i += 1) {
      const response = await POST(request({ mode: 'content', code: 'const a = 1;' }, ip));
      last = response.status;
    }
    expect(last).toBe(429);
  });
});
