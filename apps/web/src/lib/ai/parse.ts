import { AiError } from './errors';
import { explanationSchema, type Explanation } from './schema';

/** Pulls the first balanced JSON object out of a string. */
function extractJsonObject(text: string): string | null {
  const start = text.indexOf('{');
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i += 1) {
    const char = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
    } else if (char === '"') {
      inString = true;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

/** Parses and validates a model response into a structured explanation. */
export function parseExplanation(raw: string): Explanation {
  const json = extractJsonObject(raw);
  if (!json) throw new AiError('bad_response', 'The model did not return JSON.');

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new AiError('bad_response', 'The model returned malformed JSON.');
  }

  const result = explanationSchema.safeParse(data);
  if (!result.success) {
    throw new AiError('bad_response', 'The model response was missing required fields.');
  }
  return result.data;
}
