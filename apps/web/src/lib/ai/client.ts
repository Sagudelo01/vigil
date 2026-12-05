import { getProvider, type Provider } from './providers';
import { AiError, codeFromStatus } from './errors';

export interface CompletionParams {
  provider: Provider['id'];
  model: string;
  apiKey: string;
  system: string;
  user: string;
  signal: AbortSignal;
}

const MAX_TOKENS = 1024;

async function send(url: string, init: RequestInit, signal: AbortSignal): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AiError('timeout', 'The request to the model timed out.');
    }
    throw new AiError('network', 'Could not reach the model provider.');
  }
}

async function failFrom(response: Response): Promise<never> {
  const code = codeFromStatus(response.status);
  throw new AiError(code, `The provider responded with ${response.status}.`);
}

async function callOpenAiCompatible(provider: Provider, params: CompletionParams): Promise<string> {
  const response = await send(
    `${provider.baseUrl}/chat/completions`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey}`,
        'X-Title': 'Vigil',
      },
      body: JSON.stringify({
        model: params.model,
        temperature: 0.2,
        max_tokens: MAX_TOKENS,
        messages: [
          { role: 'system', content: params.system },
          { role: 'user', content: params.user },
        ],
      }),
    },
    params.signal,
  );

  if (!response.ok) await failFrom(response);

  const body = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = body.choices?.[0]?.message?.content;
  if (!text) throw new AiError('bad_response', 'The model returned an empty response.');
  return text;
}

async function callAnthropic(provider: Provider, params: CompletionParams): Promise<string> {
  const response = await send(
    `${provider.baseUrl}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': params.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: params.model,
        max_tokens: MAX_TOKENS,
        temperature: 0.2,
        system: params.system,
        messages: [{ role: 'user', content: params.user }],
      }),
    },
    params.signal,
  );

  if (!response.ok) await failFrom(response);

  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = body.content?.find((part) => part.type === 'text')?.text;
  if (!text) throw new AiError('bad_response', 'The model returned an empty response.');
  return text;
}

/** Sends a completion request through the adapter for the given provider. */
export function requestCompletion(params: CompletionParams): Promise<string> {
  const provider = getProvider(params.provider);
  return provider.kind === 'anthropic'
    ? callAnthropic(provider, params)
    : callOpenAiCompatible(provider, params);
}
