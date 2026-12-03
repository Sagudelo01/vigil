import { z } from 'zod';
import { LIMITS, hasSourceExtension } from './limits';

const byteLength = (text: string): number => new TextEncoder().encode(text).length;

const filename = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine(hasSourceExtension, 'File name must end in a JavaScript or TypeScript extension.');

const contentRequest = z.object({
  mode: z.literal('content'),
  filename: filename.default('input.ts'),
  code: z
    .string()
    .min(1, 'Paste some code to analyze.')
    .refine(
      (code) => byteLength(code) <= LIMITS.maxFileBytes,
      'The source exceeds the size limit.',
    ),
});

const githubRequest = z.object({
  mode: z.literal('github'),
  url: z.string().trim().min(1, 'Enter a repository URL.').max(300),
});

export const analyzeRequestSchema = z.discriminatedUnion('mode', [contentRequest, githubRequest]);

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
export type ContentRequest = z.infer<typeof contentRequest>;
export type GithubRequest = z.infer<typeof githubRequest>;
