import { NextResponse } from 'next/server';
import { getSession, encryptSessionPayload } from '@/lib/auth';
import { getUserProfile } from '@/lib/profile';

export async function GET() {
  const session = await getSession();

  const noise = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));

  if (!session) {
    const blob = await encryptSessionPayload({ s: 0, n: noise });
    return NextResponse.json({ d: blob });
  }

  let avatarUrl = null;
  let bannerPreset = null;
  let role = session.role;
  try {
    const profile = await getUserProfile(session.id);
    if (profile) {
      avatarUrl = profile.avatarUrl;
      bannerPreset = profile.bannerPreset;
      role = profile.role;
    }
  } catch {}

  const blob = await encryptSessionPayload({
    s: 1,
    u: {
      id: session.id,
      username: session.username,
      email: session.email,
      role: role,
      avatarUrl,
      bannerPreset,
    },
    n: noise,
  });

  return NextResponse.json({ d: blob });
}
