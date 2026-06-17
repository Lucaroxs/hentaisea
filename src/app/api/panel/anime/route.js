import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryAll } from '@/lib/db';

export async function GET() {
  const animes = await queryAll('SELECT id, title FROM animes ORDER BY title ASC', []);
  return NextResponse.json({ animes });
}

export async function POST(req) {
  try {
    const session = await requireRole('uploader', 'admin');
    const { id, title, imageUrl, backdropUrl, score, description, genres, status, categoryIds } = await req.json();

    if (!id || !title || !imageUrl) {
      return NextResponse.json({ error: 'id, title ve imageUrl zorunlu' }, { status: 400 });
    }

    if (!/^[a-z0-9-]+$/.test(id)) {
      return NextResponse.json({ error: 'ID sadece küçük harf, rakam ve - içerebilir' }, { status: 400 });
    }

    await execute(
      `INSERT INTO animes (id, title, image_url, backdrop_url, score, description, genres, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id.trim(),
        title.trim(),
        imageUrl.trim(),
        backdropUrl?.trim() || null,
        parseFloat(score) || 8.5,
        description?.trim() || null,
        genres?.trim() || null,
        status || 'ongoing',
        Number(session.id),
      ]
    );

    if (categoryIds && Array.isArray(categoryIds) && categoryIds.length > 0) {
      for (const catId of categoryIds) {
        await execute(
          `INSERT INTO anime_categories (anime_id, category_id, badge, sort_order)
           VALUES ($1, $2, NULL, 0)
           ON CONFLICT (anime_id, category_id) DO UPDATE SET sort_order = EXCLUDED.sort_order`,
          [id.trim(), parseInt(catId)]
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err?.code === '23505') {
      return NextResponse.json({ error: 'Bu ID zaten kullanımda' }, { status: 409 });
    }
    console.error('[panel/anime] POST error:', err);
    return NextResponse.json({ error: err.message || 'Sunucu hatası' }, { status: 500 });
  }
}