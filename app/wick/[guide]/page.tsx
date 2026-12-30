import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WICK_URL } from '../config';
import WickLogin from '../WickLogin';

// Short guide address: gothicwalks.com/wick/grem (or /jonita, /leroy, /jd).
// The guide enters their code once; the phone remembers them after that.

export const metadata: Metadata = {
  title: 'WICK · Gothic Walks',
  robots: { index: false, follow: false },
};

const DISPLAY_NAMES: Record<string, string> = { jd: 'JD', leroy: 'LeRoy' };

export default async function WickGuidePage({
  params,
}: {
  params: Promise<{ guide: string }>;
}) {
  const { guide } = await params;
  const slug = guide.toLowerCase();
  if (!/^[a-z0-9]{2,20}$/.test(slug)) notFound();
  const name = DISPLAY_NAMES[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1);

  return <WickLogin guide={slug} name={name} wickUrl={WICK_URL} />;
}
