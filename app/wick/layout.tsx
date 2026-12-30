import type { Metadata, Viewport } from 'next';

// Makes WICK work as a home-screen app: its own icon (app/wick/apple-icon.png),
// the name "WICK", and full-screen launch without browser bars.
// The manifest has no start_url on purpose, so a guide's saved app opens their own page.

export const metadata: Metadata = {
  title: 'WICK · Gothic Walks',
  robots: { index: false, follow: false },
  manifest: '/wick.webmanifest',
  appleWebApp: { capable: true, title: 'WICK', statusBarStyle: 'black' },
};

export const viewport: Viewport = {
  themeColor: '#141210',
};

export default function WickLayout({ children }: { children: React.ReactNode }) {
  return children;
}
