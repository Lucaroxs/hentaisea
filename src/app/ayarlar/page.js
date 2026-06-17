import { requireAuth } from '@/lib/requireAuth';
import { getUserProfile, getUserSettings } from '@/lib/profile';
import SettingsClient from './SettingsClient';

export const metadata = {
  title: 'Ayarlar — HentaiSea',
};

export const dynamic = 'force-dynamic';

export default async function AyarlarPage() {
  const session = await requireAuth();
  const [profile, settings] = await Promise.all([
    getUserProfile(session.id),
    getUserSettings(session.id),
  ]);

  if (!profile) return null;

  return <SettingsClient initialProfile={profile} initialSettings={settings} />;
}
