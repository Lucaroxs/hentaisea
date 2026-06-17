import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryAll } from '@/lib/db';

export async function GET() {
  try {
    await requireRole('admin');

    const categories = await queryAll('SELECT * FROM categories ORDER BY sort_order ASC, name ASC');
    const mappings = await queryAll(
      `SELECT ac.anime_id, ac.category_id, ac.badge, ac.sort_order, a.title
       FROM anime_categories ac
       JOIN animes a ON a.id = ac.anime_id
       ORDER BY ac.sort_order ASC`
    );

    const categorized = categories.map(cat => ({
      ...cat,
      animes: mappings.filter(m => m.category_id === cat.id)
    }));

    return NextResponse.json({ categories: categorized });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await requireRole('admin');
    const { name, sortOrder } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Kategori adı zorunlu' }, { status: 400 });
    }

    let slug = name.trim().toLowerCase()
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    if (!slug) slug = 'category-' + Date.now();

    await execute(
      'INSERT INTO categories (name, slug, sort_order) VALUES ($1, $2, $3)',
      [name.trim(), slug, parseInt(sortOrder) || 0]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err?.code === '23505') {
      return NextResponse.json({ error: 'Bu kategori adı veya benzer bir kategori zaten var' }, { status: 400 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}