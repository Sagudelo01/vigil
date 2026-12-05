export type AiErrorCode =
  | 'invalid_key'
  | 'rate_limited'
  | 'not_found'
  | 'timeout'
  | 'network'
  | 'bad_response'
  | 'provider_error';

export class AiError extends Error {
  constructor(
    readonly code: AiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AiError';
  }
}

export const AI_ERROR_STATUS: Record<AiErrorCode, number> = {
  invalid_key: 401,
  rate_limited: 429,
  not_found: 404,
  timeout: 504,
  network: 502,
  bad_response: 502,
  provider_error: 502,
};

/** Maps an upstream provider HTTP status to a Vigil error code. */
export function codeFromStatus(status: number): AiErrorCode {
  if (status === 401 || status === 403) return 'invalid_key';
  if (status === 404) return 'not_found';
  if (status === 429) return 'rate_limited';
  if (status === 400) return 'not_found';
  return 'provider_error';
}
