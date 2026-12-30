import type { Metadata } from 'next';
import { cookies } from 'next/headers';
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
  searchParams,
}: {
  params: Promise<{ guide: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { guide } = await params;
  const logout = 'logout' in (await searchParams);
  const slug = guide.toLowerCase();
  if (!/^[a-z0-9]{2,20}$/.test(slug)) notFound();
  const name = DISPLAY_NAMES[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1);

  const saved = logout ? '' : ((await cookies()).get(`wick_${slug}`)?.value ?? '');

  return <WickLogin guide={slug} name={name} wickUrl={WICK_URL} initialToken={saved} logout={logout} />;
}
