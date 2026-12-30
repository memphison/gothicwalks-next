import { cookies } from 'next/headers';
import { WICK_URL } from '../../wick/config';

const YEAR_ISH = 60 * 60 * 24 * 400; // browsers cap cookie lifetimes at about 400 days

// Checks a WICK guide code with the Apps Script portal and returns that guide's
// private token. Wrong-code limits and lockouts are enforced by WICK itself.

export async function POST(request: Request) {
  let guide = '';
  let code = '';
  try {
    const body = await request.json();
    guide = String(body.guide ?? '').toLowerCase();
    code = String(body.code ?? '').toUpperCase();
  } catch {
    return Response.json({ ok: false, error: 'Bad request.' }, { status: 400 });
  }
  if (!/^[a-z0-9]{2,20}$/.test(guide) || !/^[A-Z0-9]{3,12}$/.test(code)) {
    return Response.json({ ok: false, error: 'That code doesn\u2019t match.' });
  }

  try {
    const url = `${WICK_URL}?login=${encodeURIComponent(guide)}&code=${encodeURIComponent(code)}`;
    const res = await fetch(url, { cache: 'no-store', redirect: 'follow' });
    const data = await res.json();
    if (data.ok && data.token) {
      // Remember this phone in a long-lived cookie too, so the login survives browsers that clear page storage.
      (await cookies()).set(`wick_${guide}`, String(data.token), {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        maxAge: YEAR_ISH,
      });
    }
    return Response.json({
      ok: Boolean(data.ok),
      token: data.ok ? String(data.token) : undefined,
      error: data.ok ? undefined : String(data.error || 'That code doesn\u2019t match.'),
    });
  } catch {
    return Response.json({ ok: false, error: 'Could not reach WICK. Try again in a moment.' }, { status: 502 });
  }
}

// Forget this phone's login (used by gothicwalks.com/wick/<name>?logout).
export async function DELETE(request: Request) {
  const guide = (new URL(request.url).searchParams.get('guide') ?? '').toLowerCase();
  if (/^[a-z0-9]{2,20}$/.test(guide)) (await cookies()).delete(`wick_${guide}`);
  return Response.json({ ok: true });
}
