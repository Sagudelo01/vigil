# @vigil/web

The web interface for Vigil, built with Next.js (App Router), TypeScript, and
Tailwind CSS. It reuses `@sagudelo01/vigil` for all analysis.

## Development

From the repository root:

```bash
pnpm --filter @sagudelo01/vigil build
pnpm --filter @vigil/web dev
```

## Modes

- Paste or upload a single JavaScript or TypeScript file.
- Analyze a public GitHub repository by URL.

## Deployment

Deploy to Vercel with `apps/web` as the project root. Set an optional
`GITHUB_TOKEN` to raise the GitHub API rate limit for repository mode; see
`.env.example`.

## Safety

The server never runs analyzed code. Requests are validated with zod and
bounded by the limits in `src/lib/limits.ts`, the API is rate limited per
client, and submitted code is analyzed in memory and never stored.
