import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryAll } from '@/lib/db';

export async function GET() {
  try {
    await requireRole('admin');
    const banners = await queryAll('SELECT * FROM banner_slides ORDER BY sort_order ASC, created_at DESC');
    return NextResponse.json({ banners });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await requireRole('admin');
    const body = await req.json();
    const { animeId, title, description, imageUrl, backdropUrl, watchUrl, sortOrder } = body;

    if (!title || !imageUrl || !backdropUrl) {
      return NextResponse.json({ error: 'Başlık, görsel ve arka plan zorunlu' }, { status: 400 });
    }

    await execute(
      `INSERT INTO banner_slides (anime_id, title, description, image_url, backdrop_url, watch_url, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, true)`,
      [
        animeId || null,
        title.trim(),
        description?.trim() || null,
        imageUrl.trim(),
        backdropUrl.trim(),
        watchUrl?.trim() || '/',
        parseInt(sortOrder) || 0,
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}