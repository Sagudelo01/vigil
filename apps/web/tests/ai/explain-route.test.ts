import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/explain/route';
import { resetRateLimits } from '@/lib/rate-limit';

const explanation = { why: 'because', impact: 'risk', fixedCode: 'const a = 1;' };

let ipCounter = 0;

function validBody() {
  return {
    provider: 'openai',
    model: 'gpt-4o-mini',
    apiKey: 'sk-test',
    lang: 'en',
    finding: {
      ruleId: 'no-eval',
      message: 'Avoid eval.',
      severity: 'error',
      file: 'a.ts',
      line: 1,
      column: 1,
      snippet: 'eval(x);',
    },
  };
}

function request(body: unknown, ip?: string): Request {
  ipCounter += 1;
  return new Request('http://localhost/api/explain', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip ?? `10.1.0.${ipCounter}`,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function stubProvider(status: number, payload: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(payload), { status })),
  );
}

beforeEach(() => resetRateLimits());
afterEach(() => vi.unstubAllGlobals());

describe('POST /api/explain', () => {
  it('returns a validated explanation', async () => {
    stubProvider(200, { choices: [{ message: { content: JSON.stringify(explanation) } }] });
    const response = await POST(request(validBody()));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ explanation });
  });

  it('rejects invalid input with 400', async () => {
    const body = validBody();
    body.apiKey = '';
    const response = await POST(request(body));
    expect(response.status).toBe(400);
  });

  it('maps a rejected key to 401', async () => {
    stubProvider(401, {});
    const response = await POST(request(validBody()));
    expect(response.status).toBe(401);
    expect((await response.json()).code).toBe('invalid_key');
  });

  it('reports a non-JSON model reply as 502', async () => {
    stubProvider(200, { choices: [{ message: { content: 'not json at all' } }] });
    const response = await POST(request(validBody()));
    expect(response.status).toBe(502);
    expect((await response.json()).code).toBe('bad_response');
  });

  it('rate limits after the explain quota', async () => {
    stubProvider(200, { choices: [{ message: { content: JSON.stringify(explanation) } }] });
    const ip = '198.51.100.7';
    let last = 200;
    for (let i = 0; i <= 15; i += 1) {
      last = (await POST(request(validBody(), ip))).status;
    }
    expect(last).toBe(429);
  });
});
