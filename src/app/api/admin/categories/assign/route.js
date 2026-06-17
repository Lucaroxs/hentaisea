import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute } from '@/lib/db';

export async function POST(req) {
  try {
    await requireRole('admin');
    const { animeId, categoryId, badge, sortOrder } = await req.json();

    if (!animeId || !categoryId) {
      return NextResponse.json({ error: 'Anime ve Kategori seçimi zorunlu' }, { status: 400 });
    }

    await execute(
      `INSERT INTO anime_categories (anime_id, category_id, badge, sort_order)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (anime_id, category_id) DO UPDATE SET badge = EXCLUDED.badge, sort_order = EXCLUDED.sort_order`,
      [animeId, parseInt(categoryId), badge?.trim() || null, parseInt(sortOrder) || 0]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await requireRole('admin');
    const { searchParams } = new URL(req.url);
    const animeId = searchParams.get('animeId');
    const categoryId = parseInt(searchParams.get('categoryId'));

    if (!animeId || !categoryId) {
      return NextResponse.json({ error: 'Anime ID ve Kategori ID zorunlu' }, { status: 400 });
    }

    await execute(
      'DELETE FROM anime_categories WHERE anime_id = $1 AND category_id = $2',
      [animeId, categoryId]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}