import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryOne } from '@/lib/db';

function normalizeCategoryIds(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((id) => parseInt(id)).filter((id) => Number.isInteger(id) && id > 0))];
}

async function getAdminAnime(animeId) {
  return queryOne(
    `SELECT a.id, a.title, a.image_url, a.backdrop_url, a.description, a.score, a.genres, a.status,
            (SELECT COUNT(*) FROM episodes WHERE anime_id = a.id) AS episode_count,
            EXISTS(SELECT 1 FROM banner_slides bs WHERE bs.anime_id = a.id AND bs.is_active = TRUE) AS show_in_banner,
            COALESCE((SELECT MIN(bs.sort_order) FROM banner_slides bs WHERE bs.anime_id = a.id AND bs.is_active = TRUE), 0) AS banner_sort_order,
            (SELECT STRING_AGG(ac.category_id::text, ',') FROM anime_categories ac WHERE ac.anime_id = a.id) AS category_ids,
            a.created_at
     FROM animes a
     WHERE a.id = $1`,
    [animeId]
  );
}

export async function PATCH(req, { params }) {
  try {
    await requireRole('admin');
    const { id: animeId } = await params;
    const body = await req.json();

    const anime = await queryOne('SELECT id FROM animes WHERE id = $1', [animeId]);
    if (!anime) {
      return NextResponse.json({ error: 'Anime bulunamadi' }, { status: 404 });
    }

    const title = String(body.title || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();
    const backdropUrl = String(body.backdropUrl || '').trim();
    const description = String(body.description || '').trim();
    const genres = String(body.genres || '').trim();
    const status = ['ongoing', 'completed', 'upcoming'].includes(body.status) ? body.status : 'ongoing';
    const score = Number.parseFloat(body.score);
    const categoryIds = normalizeCategoryIds(body.categoryIds);
    const showInBanner = Boolean(body.showInBanner);
    const bannerSortOrder = Number.parseInt(body.bannerSortOrder) || 0;

    if (!title || !imageUrl) {
      return NextResponse.json({ error: 'Baslik ve Poster URL zorunlu' }, { status: 400 });
    }

    await execute(
      `UPDATE animes
       SET title = $1, image_url = $2, backdrop_url = $3, score = $4, description = $5, genres = $6, status = $7
       WHERE id = $8`,
      [
        title,
        imageUrl,
        backdropUrl || null,
        Number.isFinite(score) ? score : 8.5,
        description || null,
        genres || null,
        status,
        animeId,
      ]
    );

    await execute('DELETE FROM anime_categories WHERE anime_id = $1', [animeId]);
    for (const categoryId of categoryIds) {
      await execute(
        `INSERT INTO anime_categories (anime_id, category_id, badge, sort_order)
         VALUES ($1, $2, NULL, 0)`,
        [animeId, categoryId]
      );
    }

    await execute('DELETE FROM banner_slides WHERE anime_id = $1', [animeId]);
    if (showInBanner) {
      await execute(
        `INSERT INTO banner_slides (anime_id, title, description, image_url, backdrop_url, watch_url, sort_order, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)`,
        [
          animeId,
          title,
          description || null,
          imageUrl,
          backdropUrl || imageUrl,
          `/watch/${animeId}`,
          bannerSortOrder,
        ]
      );
    }

    const updated = await getAdminAnime(animeId);
    return NextResponse.json({ ok: true, anime: updated });
  } catch (err) {
    console.error('[admin/anime/[id]] PATCH error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await requireRole('admin');
    const { id: animeId } = await params;

    const anime = await queryOne('SELECT id FROM animes WHERE id = $1', [animeId]);
    if (!anime) {
      return NextResponse.json({ error: 'Anime bulunamadı' }, { status: 404 });
    }

    await execute('DELETE FROM banner_slides WHERE anime_id = $1', [animeId]);
    await execute('DELETE FROM animes WHERE id = $1', [animeId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin/anime/[id]] DELETE error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}