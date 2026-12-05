import { z } from 'zod';
import { PROVIDER_IDS, type ProviderId } from './providers';

const severity = z.enum(['error', 'warning', 'info']);

export const findingInputSchema = z.object({
  ruleId: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  severity,
  file: z.string().max(400),
  line: z.number().int().nonnegative(),
  column: z.number().int().nonnegative(),
  snippet: z.string().max(2000),
  /** A few lines of surrounding code, treated as untrusted text. */
  context: z.string().max(6000).optional(),
});

export const explainRequestSchema = z.object({
  provider: z.enum(PROVIDER_IDS as [ProviderId, ...ProviderId[]]),
  model: z.string().trim().min(1, 'Choose a model.').max(120),
  apiKey: z.string().trim().min(1, 'Enter an API key.').max(400),
  lang: z.enum(['en', 'es']),
  finding: findingInputSchema,
});

export type ExplainRequest = z.infer<typeof explainRequestSchema>;
export type FindingInput = z.infer<typeof findingInputSchema>;

/** The structured explanation the model must return. */
export const explanationSchema = z.object({
  why: z.string().min(1),
  impact: z.string().min(1),
  fixedCode: z.string().min(1),
});

export type Explanation = z.infer<typeof explanationSchema>;
