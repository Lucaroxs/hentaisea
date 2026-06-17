import { notFound } from 'next/navigation';
import { getAnimeById, getRelatedAnime } from '@/lib/homeData';
import { queryAll } from '@/lib/db';
import { getSession } from '@/lib/auth';
import AnimePageClient from './AnimePageClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const anime = await getAnimeById(id);
  if (!anime) return { title: 'Bulunamadı — HentaiSea' };
  return {
    title: `${anime.title} — HentaiSea`,
    description: anime.description || '',
  };
}

export default async function WatchPage({ params }) {
  const { id } = await params;
  const anime = await getAnimeById(id);
  if (!anime) notFound();

  const [related, episodes, session] = await Promise.all([
    getRelatedAnime(anime.id, anime.genres, 12),
    queryAll(
      `SELECT e.id, e.episode_number, e.title, e.video_url, s.season_number
       FROM episodes e
       LEFT JOIN seasons s ON s.id = e.season_id
       WHERE e.anime_id = $1
       ORDER BY s.season_number ASC, e.episode_number ASC`,
      [anime.id]
    ),
    getSession(),
  ]);

  return (
    <AnimePageClient
      anime={anime}
      related={related}
      episodes={episodes}
      currentUser={session}
    />
  );
}
