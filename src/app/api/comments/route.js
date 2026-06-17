import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { execute, executeReturning, queryAll } from '@/lib/db';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const animeId = searchParams.get('animeId');

    if (!animeId) {
      return NextResponse.json({ error: 'animeId parametresi zorunlu' }, { status: 400 });
    }

    const comments = await queryAll(
      `SELECT c.id, c.content, c.created_at, u.username, u.avatar_preset
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.anime_id = $1
       ORDER BY c.created_at DESC`,
      [animeId]
    );

    return NextResponse.json({ comments });
  } catch (err) {
    console.error('GET comments error:', err);
    return NextResponse.json({ error: 'Yorumlar yüklenemedi.' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session?.id) {
      return NextResponse.json({ error: 'Oturum gerekli.' }, { status: 401 });
    }

    const { animeId, content } = await req.json();

    if (!animeId || !content || !content.trim()) {
      return NextResponse.json({ error: 'animeId ve content zorunlu' }, { status: 400 });
    }

    const inserted = await executeReturning(
      'INSERT INTO comments (user_id, anime_id, content) VALUES ($1, $2, $3) RETURNING id',
      [session.id, animeId, content.trim()]
    );

    const comment = await queryAll(
      `SELECT c.id, c.content, c.created_at, u.username, u.avatar_preset
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.id = $1`,
      [inserted.id]
    );

    return NextResponse.json({ comment: comment[0] });
  } catch (err) {
    console.error('POST comment error:', err);
    return NextResponse.json({ error: 'Yorum gönderilemedi.' }, { status: 500 });
  }
}