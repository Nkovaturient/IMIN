import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

/* Self-hosted, latin subset only, 60KB total for all three files.
   `adjustFontFallback` matches the fallback metrics so the swap costs 0 CLS. */
const fraunces = localFont({
  src: './fonts/fraunces-600.woff2',
  weight: '600',
  style: 'normal',
  display: 'swap',
  variable: '--font-fraunces',
  preload: true,
  adjustFontFallback: 'Times New Roman',
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

const anek = localFont({
  src: [
    { path: './fonts/anek-latin-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/anek-latin-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-anek',
  /* Not preloaded: the LCP element is the display-font h1. Preloading body
     weights would put 40KB of font ahead of the stylesheet on the critical path.
     Metric-matched fallback means the late swap costs 0 CLS. */
  preload: false,
  adjustFontFallback: 'Arial',
  fallback: ['ui-sans-serif', 'system-ui', 'Arial', 'sans-serif'],
});

export const metadata: Metadata = {
  title: 'IMIN — Understand your insurance policy',
  description:
    'A friendly walkthrough of what your insurance policy actually covers — from official documents, for ordinary people. Educational only, not advice.',
  applicationName: 'IMIN',
  formatDetection: { telephone: false },
  openGraph: {
    title: 'IMIN — Understand your insurance policy',
    description:
      'What your policy covers, what it does not, and how the numbers work — from official documents.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfaf4' },
    { media: '(prefers-color-scheme: dark)', color: '#151a22' },
  ],
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${anek.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
