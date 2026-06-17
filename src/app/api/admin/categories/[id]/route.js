import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute } from '@/lib/db';

export async function DELETE(req, { params }) {
  try {
    await requireRole('admin');
    const { id } = await params;
    const catId = parseInt(id);

    await execute('DELETE FROM categories WHERE id = $1', [catId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}