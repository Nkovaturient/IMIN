import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IMIN — Understand your insurance policy',
  description:
    'Friendly 3D walkthrough to understand what your insurance policy covers — educational only, not advice.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
