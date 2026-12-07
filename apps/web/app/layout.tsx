import type { Metadata } from 'next';
import './globals.css';

const DESCRIPTION =
  'Static analysis for JavaScript and TypeScript. Paste code or point at a public GitHub repository and review security and bug findings.';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Vigil',
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'Vigil',
    title: 'Vigil',
    description: DESCRIPTION,
    url: '/',
    images: [{ url: '/og-v3.png', width: 1200, height: 630, alt: 'Vigil analysis interface' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vigil',
    description: DESCRIPTION,
    images: ['/og-v3.png'],
  },
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('vigil-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
