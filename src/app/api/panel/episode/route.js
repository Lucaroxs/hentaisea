import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryAll } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const animeId = searchParams.get('animeId');
  if (!animeId) return NextResponse.json({ episodes: [] });

const episodes = await queryAll(
    `SELECT e.id, e.episode_number, e.title, e.video_url, e.created_at,
            s.season_number, s.title AS season_title
     FROM episodes e
     LEFT JOIN seasons s ON s.id = e.season_id
     WHERE e.anime_id = $1
     ORDER BY s.season_number ASC, e.episode_number ASC`,
    [animeId]
  );
  return NextResponse.json({ episodes });
}

export async function POST(req) {
  try {
    const session = await requireRole('uploader', 'admin');
    const { animeId, seasonId, episodeNumber, title, videoUrl, deleteToken, videoId, thumbnail, duration } = await req.json();

    if (!animeId || !episodeNumber || !videoUrl) {
      return NextResponse.json({ error: 'animeId, episodeNumber ve videoUrl zorunlu' }, { status: 400 });
    }

    await execute(
      `INSERT INTO episodes (anime_id, season_id, episode_number, title, video_url, delete_token, video_id, thumbnail, duration, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        animeId,
        seasonId ? parseInt(seasonId) : null,
        parseInt(episodeNumber),
        title?.trim() || null,
        videoUrl.trim(),
        deleteToken?.trim() || null,
        videoId?.trim() || null,
        thumbnail?.trim() || null,
        duration ? parseInt(duration) : null,
        Number(session.id),
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[panel/episode] POST error:', err);
    return NextResponse.json({ error: err.message || 'Sunucu hatası' }, { status: 500 });
  }
}