import { requireRole } from '@/lib/requireAuth';
import { queryAll } from '@/lib/db';
import { getUserProfile } from '@/lib/profile';
import AdminClient from './AdminClient';

export const metadata = {
  title: 'Admin Paneli — HentaiSea',
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await requireRole('admin');
  const profile = await getUserProfile(session.id);

  const [users, animes, episodes, categories] = await Promise.all([
    queryAll(
      `SELECT id, username, email, role, is_active, created_at FROM users ORDER BY created_at DESC`,
      []
    ),
    queryAll(
      `SELECT a.id, a.title, a.image_url, a.backdrop_url, a.description, a.score, a.genres, a.status,
              (SELECT COUNT(*) FROM episodes WHERE anime_id = a.id) AS episode_count,
              EXISTS(SELECT 1 FROM banner_slides bs WHERE bs.anime_id = a.id AND bs.is_active = true) AS show_in_banner,
              COALESCE((SELECT MIN(bs.sort_order) FROM banner_slides bs WHERE bs.anime_id = a.id AND bs.is_active = true), 0) AS banner_sort_order,
              (SELECT STRING_AGG(ac.category_id::text, ',') FROM anime_categories ac WHERE ac.anime_id = a.id) AS category_ids,
              a.created_at
       FROM animes a ORDER BY a.created_at DESC`,
      []
    ),
    queryAll(
      `SELECT e.id, e.episode_number, e.title AS ep_title, a.title AS anime_title,
              e.video_url, e.created_at, u.username AS uploader
       FROM episodes e
       JOIN animes a ON a.id = e.anime_id
       LEFT JOIN users u ON u.id = e.uploaded_by
       ORDER BY e.created_at DESC
       LIMIT 100`,
      []
    ),
    queryAll(
      `SELECT c.id, c.name, c.slug, c.sort_order,
              (SELECT COUNT(*) FROM anime_categories WHERE category_id = c.id) AS anime_count
       FROM categories c
       ORDER BY c.sort_order ASC, c.name ASC`,
      []
    ),
  ]);

  return <AdminClient profile={profile} users={users} animes={animes} episodes={episodes} categories={categories} />;
}
