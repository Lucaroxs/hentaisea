import { requireAuth } from '@/lib/requireAuth';
import { getUserProfile, getRecentWatch } from '@/lib/profile';
import { AVATAR_PRESETS, BANNER_PRESETS } from '@/config/profilePresets';
import ProfileClient from './ProfileClient';

export const metadata = {
  title: 'Profilim — HentaiSea',
};

export const dynamic = 'force-dynamic';

export default async function ProfilPage() {
  const session = await requireAuth();
  const profile = await getUserProfile(session.id);
  const recentWatch = await getRecentWatch(session.id);

  if (!profile) {
    return null;
  }

  return (
    <ProfileClient
      initialData={{
        profile,
        recentWatch,
        presets: { avatars: AVATAR_PRESETS, banners: BANNER_PRESETS },
      }}
    />
  );
}
