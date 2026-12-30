import type { Metadata } from 'next';

// WICK, the Gothic Walks guide portal, shown full screen at gothicwalks.com/wick.
// The portal itself runs on Google Apps Script; showing it inside this page hides
// Google's "created by a Google Apps Script user" banner and gives guides a clean link.

export const metadata: Metadata = {
  title: 'WICK · Gothic Walks',
  robots: { index: false, follow: false },
};

const WICK_URL =
  'https://script.google.com/macros/s/AKfycbykHetkT43Irgi2uR1IWdmuA4zEaX0HskvC3KhumbsHWwCV73HSN1QKf5N6mwwQBdBc4g/exec';

export default async function WickPage({
  searchParams,
}: {
  searchParams: Promise<{ g?: string }>;
}) {
  const { g } = await searchParams;
  const src = g ? `${WICK_URL}?g=${encodeURIComponent(g)}` : WICK_URL;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 9999,
        background: '#141210',
      }}
    >
      <iframe
        src={src}
        title="WICK"
        allow="clipboard-write"
        style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
      />
    </div>
  );
}
