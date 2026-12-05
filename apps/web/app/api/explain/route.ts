import { NextResponse } from 'next/server';
import { explainRequestSchema } from '@/lib/ai/schema';
import { buildSystemPrompt, buildUserPrompt } from '@/lib/ai/prompt';
import { requestCompletion } from '@/lib/ai/client';
import { parseExplanation } from '@/lib/ai/parse';
import { AiError, AI_ERROR_STATUS } from '@/lib/ai/errors';
import { checkRateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const EXPLAIN_RATE_LIMIT = 15;
const TIMEOUT_MS = 30_000;

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return `explain:${forwarded?.split(',')[0]?.trim() || 'local'}`;
}

export async function POST(request: Request): Promise<NextResponse> {
  const limit = checkRateLimit(clientKey(request), Date.now(), EXPLAIN_RATE_LIMIT);
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Slow down and try again.', code: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const parsed = explainRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid request.' },
      { status: 400 },
    );
  }

  const { provider, model, apiKey, lang, finding } = parsed.data;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const raw = await requestCompletion({
      provider,
      model,
      apiKey,
      system: buildSystemPrompt(lang),
      user: buildUserPrompt(finding),
      signal: controller.signal,
    });
    return NextResponse.json({ explanation: parseExplanation(raw) });
  } catch (error) {
    if (error instanceof AiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: AI_ERROR_STATUS[error.code] },
      );
    }
    return NextResponse.json({ error: 'Unexpected error.' }, { status: 500 });
  } finally {
    clearTimeout(timeout);
  }
}
