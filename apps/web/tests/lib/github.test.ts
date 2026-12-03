import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseRepoUrl, fetchRepoSources, GithubError } from '@/lib/github';

function jsonResponse(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
    ...init,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('parseRepoUrl', () => {
  it('parses owner and repo', () => {
    expect(parseRepoUrl('https://github.com/owner/repo')).toEqual({ owner: 'owner', repo: 'repo' });
  });

  it('parses a branch from a tree url and drops a .git suffix', () => {
    expect(parseRepoUrl('github.com/owner/repo.git/tree/dev')).toEqual({
      owner: 'owner',
      repo: 'repo',
      ref: 'dev',
    });
  });

  it('rejects non-github hosts', () => {
    expect(() => parseRepoUrl('https://gitlab.com/a/b')).toThrow(GithubError);
  });

  it('rejects a url without a repo', () => {
    expect(() => parseRepoUrl('https://github.com/owner')).toThrow(GithubError);
  });
});

describe('fetchRepoSources', () => {
  it('downloads only source files within limits', async () => {
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/repos/owner/repo')) return jsonResponse({ default_branch: 'main' });
      if (url.includes('/git/trees/')) {
        return jsonResponse({
          tree: [
            { path: 'src/a.ts', type: 'blob', size: 20 },
            { path: 'readme.md', type: 'blob', size: 10 },
            { path: 'src', type: 'tree' },
          ],
        });
      }
      return new Response('const a = 1;');
    });
    vi.stubGlobal('fetch', fetchMock);

    const sources = await fetchRepoSources('https://github.com/owner/repo');
    expect(sources).toEqual([{ path: 'src/a.ts', content: 'const a = 1;' }]);
  });

  it('throws not_found on a missing repo', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, { status: 404 })),
    );
    await expect(fetchRepoSources('https://github.com/owner/missing')).rejects.toMatchObject({
      code: 'not_found',
    });
  });

  it('throws rate_limited when GitHub reports no remaining quota', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }),
      ),
    );
    await expect(fetchRepoSources('https://github.com/owner/repo')).rejects.toMatchObject({
      code: 'rate_limited',
    });
  });

  it('throws empty when no source files exist', async () => {
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/repos/owner/repo')) return jsonResponse({ default_branch: 'main' });
      return jsonResponse({ tree: [{ path: 'readme.md', type: 'blob', size: 10 }] });
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchRepoSources('https://github.com/owner/repo')).rejects.toMatchObject({
      code: 'empty',
    });
  });
});
