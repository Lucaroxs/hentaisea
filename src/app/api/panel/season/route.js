import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryAll } from '@/lib/db';

export async function GET() {
  const seasons = await queryAll(
    'SELECT id, anime_id, season_number, title FROM seasons ORDER BY anime_id, season_number ASC',
    []
  );
  return NextResponse.json({ seasons });
}

export async function POST(req) {
  try {
    await requireRole('uploader', 'admin');
    const { animeId, seasonNumber, title } = await req.json();

    if (!animeId || !seasonNumber) {
      return NextResponse.json({ error: 'animeId ve seasonNumber zorunlu' }, { status: 400 });
    }

    await execute(
      `INSERT INTO seasons (anime_id, season_number, title) VALUES ($1, $2, $3)`,
      [animeId, parseInt(seasonNumber), title?.trim() || null]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err?.code === '23505') {
      return NextResponse.json({ error: 'Bu sezon zaten var' }, { status: 409 });
    }
    console.error('[panel/season] POST error:', err);
    return NextResponse.json({ error: err.message || 'Sunucu hatası' }, { status: 500 });
  }
}