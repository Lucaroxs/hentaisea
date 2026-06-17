import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUserProfile, updateUserProfile, getRecentWatch } from '@/lib/profile';
import { AVATAR_PRESETS, BANNER_PRESETS } from '@/config/profilePresets';

export async function GET() {
  const session = await getSession();
  if (!session?.id) {
    return NextResponse.json({ error: 'Oturum gerekli.' }, { status: 401 });
  }

  try {
    const profile = await getUserProfile(session.id);
    if (!profile) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 404 });
    }

    const recentWatch = await getRecentWatch(session.id);

    return NextResponse.json({
      profile,
      recentWatch,
      presets: { avatars: AVATAR_PRESETS, banners: BANNER_PRESETS },
    });
  } catch (err) {
    console.error('Profile GET error:', err);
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
    const profile = await updateUserProfile(session.id, {
      avatarPreset: body.avatarPreset,
      bannerPreset: body.bannerPreset,
      bio: body.bio,
    });
    return NextResponse.json({ profile });
  } catch (err) {
    console.error('Profile PATCH error:', err);
    return NextResponse.json(
      { error: err.message || 'Güncelleme başarısız.' },
      { status: 400 }
    );
  }
}