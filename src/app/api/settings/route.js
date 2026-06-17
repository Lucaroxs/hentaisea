import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUserProfile, getUserSettings, updateUserSettings } from '@/lib/profile';

export async function GET() {
  const session = await getSession();
  if (!session?.id) {
    return NextResponse.json({ error: 'Oturum gerekli.' }, { status: 401 });
  }

  try {
    const [profile, settings] = await Promise.all([
      getUserProfile(session.id),
      getUserSettings(session.id),
    ]);
    return NextResponse.json({ profile, settings });
  } catch (err) {
    console.error('Settings GET error:', err);
    return NextResponse.json({ error: 'Sunucu hatası.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const session = await getSession();
  if (!session?.id) {
    return NextResponse.json({ error: 'Oturum gerekli.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const settings = await updateUserSettings(session.id, {
      emailNotifications: body.emailNotifications,
      autoplayNext: body.autoplayNext,
      privateProfile: body.privateProfile,
    });
    return NextResponse.json({ settings });
  } catch (err) {
    console.error('Settings PATCH error:', err);
    return NextResponse.json({ error: 'Güncelleme başarısız.' }, { status: 500 });
  }
}
