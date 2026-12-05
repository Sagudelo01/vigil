import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestCompletion, type CompletionParams } from '@/lib/ai/client';
import { AiError } from '@/lib/ai/errors';

function params(overrides: Partial<CompletionParams> = {}): CompletionParams {
  return {
    provider: 'openai',
    model: 'gpt-4o-mini',
    apiKey: 'sk-test',
    system: 'sys',
    user: 'usr',
    signal: new AbortController().signal,
    ...overrides,
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('requestCompletion', () => {
  it('calls the OpenAI-compatible endpoint and returns the content', async () => {
    const fetchMock = vi.fn(
      async (_url: RequestInfo | URL, _init?: RequestInit) =>
        new Response(JSON.stringify({ choices: [{ message: { content: 'hello' } }] }), {
          status: 200,
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const text = await requestCompletion(params());
    expect(text).toBe('hello');
    const call = fetchMock.mock.calls[0];
    expect(String(call?.[0])).toContain('api.openai.com');
    expect(call?.[1]?.headers).toMatchObject({ Authorization: 'Bearer sk-test' });
  });

  it('calls the native Anthropic endpoint', async () => {
    const fetchMock = vi.fn(
      async (_url: RequestInfo | URL, _init?: RequestInit) =>
        new Response(JSON.stringify({ content: [{ type: 'text', text: 'claude' }] }), {
          status: 200,
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const text = await requestCompletion(params({ provider: 'anthropic', model: 'claude-x' }));
    expect(text).toBe('claude');
    const call = fetchMock.mock.calls[0];
    expect(String(call?.[0])).toContain('api.anthropic.com');
    expect(call?.[1]?.headers).toMatchObject({ 'x-api-key': 'sk-test' });
  });

  it.each([
    [401, 'invalid_key'],
    [403, 'invalid_key'],
    [429, 'rate_limited'],
    [404, 'not_found'],
  ])('maps status %i to %s', async (status, code) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status })),
    );
    await expect(requestCompletion(params())).rejects.toMatchObject({ code });
  });

  it('reports an empty response as bad_response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ choices: [] }), { status: 200 })),
    );
    await expect(requestCompletion(params())).rejects.toMatchObject({ code: 'bad_response' });
  });

  it('maps a fetch failure to a network error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline');
      }),
    );
    await expect(requestCompletion(params())).rejects.toBeInstanceOf(AiError);
  });
});
