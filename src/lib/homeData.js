import { queryAll, queryOne } from '@/lib/db';

function mapAnimeRow(row) {
  return {
    id: String(row.id),
    title: row.title,
    image: row.image_url,
    backdrop: row.backdrop_url,
    score: row.score ? Number(row.score).toFixed(1) : '8.5',
    description: row.description || '',
  };
}

function mapBannerSlide(row) {
  return {
    id: row.id,
    animeId: row.anime_id,
    title: row.title,
    description: row.description,
    image: row.image_url,
    backdrop: row.backdrop_url,
    watchUrl: row.watch_url,
  };
}

export async function getBannerSlides() {
  const rows = await queryAll(
    `SELECT bs.id, a.id AS anime_id, a.title, a.description, a.image_url,
            COALESCE(a.backdrop_url, a.image_url) AS backdrop_url,
            CONCAT('/watch/', a.id) AS watch_url
     FROM banner_slides bs
     JOIN animes a ON a.id = bs.anime_id
     WHERE bs.is_active = true
     ORDER BY bs.sort_order ASC, bs.created_at DESC
     LIMIT 2`
  );
  return rows.map(mapBannerSlide);
}

export async function getWatchHistoryForUser(userId) {
  if (!userId) return [];
  const uid = Number(userId);
  if (!Number.isFinite(uid)) return [];
const rows = await queryAll(
    `SELECT a.id, a.title, a.image_url, a.backdrop_url, a.score, a.description, wh.episode
     FROM watch_history wh
     JOIN animes a ON a.id = wh.anime_id
     WHERE wh.user_id = $1
     ORDER BY wh.watched_at DESC
     LIMIT 24`,
    [uid]
  );
  return rows.map((r) => ({
    ...mapAnimeRow(r),
    episode: `${r.episode}. Bölüm`,
  }));
}

export async function getHomepageCategories() {
  const categories = await queryAll(
    `SELECT id, name, slug FROM categories ORDER BY sort_order ASC, name ASC`
  );

  const result = [];
  for (const cat of categories) {
const rows = await queryAll(
      `SELECT a.id, a.title, a.image_url, a.backdrop_url, a.score, a.description, ac.badge
       FROM anime_categories ac
       JOIN animes a ON a.id = ac.anime_id
       WHERE ac.category_id = $1
       ORDER BY ac.sort_order ASC, ac.created_at DESC
       LIMIT 24`,
      [cat.id]
    );

    if (rows.length > 0) {
      result.push({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        items: rows.map(r => ({
          ...mapAnimeRow(r),
          badge: r.badge || null
        }))
      });
    }
  }
  return result;
}

export async function getAnimeById(id) {
const row = await queryOne(
    `SELECT id, title, image_url, backdrop_url, score, description, genres
     FROM animes WHERE id = $1`,
    [String(id)]
  );
  if (!row) return null;
  return {
    ...mapAnimeRow(row),
    genres: row.genres
  };
}

export async function getRelatedAnime(excludeId, genres, limit = 12) {
  let rows = [];
  const genreList = genres ? genres.split(',').map(g => g.trim()).filter(Boolean) : [];

if (genreList.length > 0) {
    let pIdx = 1;
    const likeClauses = genreList.map(() => `genres LIKE $${pIdx++}`).join(' + ');
    const idxId = pIdx++;
    const idxLimit = pIdx;
    const params = [...genreList.map(g => `%${g}%`), String(excludeId), Number(limit)];

    rows = await queryAll(
      `SELECT id, title, image_url, backdrop_url, score, description, genres,
              (${likeClauses}) AS match_count
       FROM animes
       WHERE id <> $${idxId}
       ORDER BY match_count DESC, score DESC, RANDOM()
       LIMIT $${idxLimit}`,
      params
    );
  } else {
    rows = await queryAll(
      `SELECT id, title, image_url, backdrop_url, score, description, genres
       FROM animes
       WHERE id <> $1
       ORDER BY score DESC, RANDOM()
       LIMIT $2`,
      [String(excludeId), Number(limit)]
    );
  }
  return rows.map(mapAnimeRow);
}