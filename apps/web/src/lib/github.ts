import type { SourceInput } from '@sagudelo01/vigil';
import { LIMITS, hasSourceExtension } from './limits';

export type GithubErrorCode =
  'invalid_url' | 'not_found' | 'rate_limited' | 'empty' | 'too_large' | 'network';

export class GithubError extends Error {
  constructor(
    readonly code: GithubErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'GithubError';
  }
}

export interface RepoRef {
  owner: string;
  repo: string;
  ref?: string;
}

interface TreeEntry {
  path: string;
  type: string;
  size?: number;
}

const API = 'https://api.github.com';
const RAW = 'https://raw.githubusercontent.com';

/** Parses an owner, repo, and optional branch out of a GitHub URL. */
export function parseRepoUrl(input: string): RepoRef {
  let url: URL;
  try {
    url = new URL(input.includes('://') ? input : `https://${input}`);
  } catch {
    throw new GithubError('invalid_url', 'That does not look like a URL.');
  }
  if (!/(^|\.)github\.com$/.test(url.hostname)) {
    throw new GithubError('invalid_url', 'Only github.com repositories are supported.');
  }

  const segments = url.pathname.split('/').filter(Boolean);
  const owner = segments[0];
  const repo = segments[1]?.replace(/\.git$/, '');
  if (!owner || !repo) {
    throw new GithubError('invalid_url', 'Use a URL like https://github.com/owner/repo.');
  }

  const ref = segments[2] === 'tree' && segments[3] ? segments[3] : undefined;
  return ref ? { owner, repo, ref } : { owner, repo };
}

function headers(): HeadersInit {
  const base: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'vigil-web',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) base.Authorization = `Bearer ${token}`;
  return base;
}

async function githubFetch(url: string): Promise<Response> {
  try {
    return await fetch(url, { headers: headers() });
  } catch {
    throw new GithubError('network', 'Could not reach GitHub. Try again.');
  }
}

function assertOk(response: Response): void {
  if (response.ok) return;
  if (response.status === 404) {
    throw new GithubError('not_found', 'Repository or branch not found.');
  }
  if (response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0') {
    throw new GithubError('rate_limited', 'GitHub rate limit reached. Try again later.');
  }
  throw new GithubError('network', `GitHub responded with ${response.status}.`);
}

async function resolveRef(ref: RepoRef): Promise<string> {
  if (ref.ref) return ref.ref;
  const response = await githubFetch(`${API}/repos/${ref.owner}/${ref.repo}`);
  assertOk(response);
  const body = (await response.json()) as { default_branch?: string };
  return body.default_branch ?? 'main';
}

async function listTree(ref: RepoRef, branch: string): Promise<TreeEntry[]> {
  const url = `${API}/repos/${ref.owner}/${ref.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`;
  const response = await githubFetch(url);
  assertOk(response);
  const body = (await response.json()) as { tree?: TreeEntry[] };
  return body.tree ?? [];
}

/** Keeps source files within the file-count and total-size limits. */
function selectFiles(tree: TreeEntry[]): string[] {
  const selected: string[] = [];
  let totalBytes = 0;
  for (const entry of tree) {
    if (entry.type !== 'blob' || !hasSourceExtension(entry.path)) continue;
    const size = entry.size ?? 0;
    if (size > LIMITS.maxFileBytes) continue;
    if (selected.length >= LIMITS.maxFiles) break;
    if (totalBytes + size > LIMITS.maxTotalBytes) break;
    selected.push(entry.path);
    totalBytes += size;
  }
  return selected;
}

async function fetchRaw(ref: RepoRef, branch: string, path: string): Promise<SourceInput | null> {
  const encoded = path.split('/').map(encodeURIComponent).join('/');
  const response = await githubFetch(`${RAW}/${ref.owner}/${ref.repo}/${branch}/${encoded}`);
  if (!response.ok) return null;
  return { path, content: await response.text() };
}

/** Downloads the JavaScript and TypeScript sources of a public repo,
 * bounded by the configured limits. The files are held in memory and
 * never written to disk or executed. */
export async function fetchRepoSources(input: string): Promise<SourceInput[]> {
  const ref = parseRepoUrl(input);
  const branch = await resolveRef(ref);
  const paths = selectFiles(await listTree(ref, branch));

  if (paths.length === 0) {
    throw new GithubError('empty', 'No JavaScript or TypeScript files found in that repository.');
  }

  const sources = await Promise.all(paths.map((path) => fetchRaw(ref, branch, path)));
  return sources.filter((source): source is SourceInput => source !== null);
}
