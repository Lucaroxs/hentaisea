import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute } from '@/lib/db';

export async function DELETE(req, { params }) {
  try {
    await requireRole('admin');
    const { id } = await params;
    const bannerId = parseInt(id);

    await execute('DELETE FROM banner_slides WHERE id = $1', [bannerId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}