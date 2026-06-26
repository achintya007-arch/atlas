import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';

/**
 * The Instrument type voice — Space Grotesk for the UI (engineered, purpose-built)
 * and JetBrains Mono for every numeric readout (tabular, instrument-grade). Both
 * are self-hosted by next/font at build time — bundled, never fetched at runtime,
 * so Atlas stays fully functional offline.
 */
const sans = Space_Grotesk({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  applicationName: 'Atlas',
  title: 'Atlas',
  description: 'A personal operating system. One move at a time.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Atlas',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#161a20',
  width: 'device-width',
  initialScale: 1,
  // Zoom is left enabled on purpose — blocking it is an accessibility failure.
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
