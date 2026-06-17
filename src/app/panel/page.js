import { requireRole } from '@/lib/requireAuth';
import { queryAll } from '@/lib/db';
import { getUserProfile } from '@/lib/profile';
import PanelClient from './PanelClient';

export const metadata = {
  title: 'İçerik Paneli — HentaiSea',
};

export const dynamic = 'force-dynamic';

export default async function PanelPage() {
  const session = await requireRole('uploader', 'admin');
  const profile = await getUserProfile(session.id);

  // Mevcut animeleri çek (bölüm eklerken seçim için)
  const animes = await queryAll(
    'SELECT id, title FROM animes ORDER BY title ASC',
    []
  );

  // Her anime'nin sezonlarını çek
  const seasons = await queryAll(
    'SELECT id, anime_id, season_number, title FROM seasons ORDER BY anime_id, season_number ASC',
    []
  );

  // Kategorileri çek
  const categories = await queryAll(
    'SELECT id, name, slug FROM categories ORDER BY sort_order ASC, name ASC',
    []
  );

  return (
    <PanelClient
      profile={profile}
      user={{ id: session.id, username: session.username, role: session.role }}
      animes={animes}
      seasons={seasons}
      categories={categories}
    />
  );
}
