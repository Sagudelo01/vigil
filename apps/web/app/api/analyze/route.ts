import { NextResponse } from 'next/server';
import type { SourceInput } from '@sagudelo01/vigil';
import { analyzeRequestSchema } from '@/lib/schema';
import { fetchRepoSources, GithubError, type GithubErrorCode } from '@/lib/github';
import { checkRateLimit } from '@/lib/rate-limit';
import { runAnalysis } from '@/lib/analysis';
import type { ApiError } from '@/lib/types';

export const runtime = 'nodejs';

const GITHUB_STATUS: Record<GithubErrorCode, number> = {
  invalid_url: 400,
  not_found: 404,
  rate_limited: 429,
  empty: 422,
  too_large: 413,
  network: 502,
};

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || 'local';
}

function fail(error: string, status: number, code?: string): NextResponse<ApiError> {
  return NextResponse.json(code ? { error, code } : { error }, { status });
}

export async function POST(request: Request): Promise<NextResponse> {
  const limit = checkRateLimit(clientKey(request));
  if (!limit.ok) {
    return NextResponse.json(
      {
        error: 'Too many requests. Slow down and try again.',
        code: 'rate_limited',
      } satisfies ApiError,
      { status: 429, headers: { 'Retry-After': String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('Request body must be valid JSON.', 400);
  }

  const parsed = analyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? 'Invalid request.', 400);
  }

  let inputs: SourceInput[];
  if (parsed.data.mode === 'content') {
    inputs = [{ path: parsed.data.filename, content: parsed.data.code }];
  } else {
    try {
      inputs = await fetchRepoSources(parsed.data.url);
    } catch (error) {
      if (error instanceof GithubError) {
        return fail(error.message, GITHUB_STATUS[error.code], error.code);
      }
      return fail('Unexpected error while fetching the repository.', 500);
    }
  }

  return NextResponse.json(runAnalysis(inputs));
}
