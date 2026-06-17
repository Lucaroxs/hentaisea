import { NextResponse } from 'next/server';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

export async function GET() {
  const token = process.env.TMDB_BEARER_TOKEN;

  if (!token) {
    return NextResponse.json({ images: [] }, { status: 500 });
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  try {
    const pages = await Promise.all(
      [1, 2, 3, 4].map((page) =>
        fetch(
          `${TMDB_BASE}/discover/tv?with_genres=16&with_keywords=210024&sort_by=popularity.desc&page=${page}&language=tr-TR`,
          { headers, next: { revalidate: 3600 } }
        ).then((r) => r.json())
      )
    );

    const allResults = pages.flatMap((p) => p.results || []);

    const seen = new Set();
    const images = [];

    for (const item of allResults) {
      if (!item.poster_path || seen.has(item.id)) continue;
      seen.add(item.id);
      images.push({
        id: item.id,
        title: item.name || item.original_name || '',
        image: `${IMG_BASE}${item.poster_path}`,
      });
    }

    return NextResponse.json({ images });
  } catch (err) {
    console.error('TMDB API error:', err);
    return NextResponse.json({ images: [] }, { status: 500 });
  }
}
