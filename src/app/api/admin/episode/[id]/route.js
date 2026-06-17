import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryOne } from '@/lib/db';

export async function DELETE(req, { params }) {
  try {
    await requireRole('admin');
    const { id } = await params;
    const episodeId = parseInt(id);

    const ep = await queryOne('SELECT id, delete_token FROM episodes WHERE id = $1', [episodeId]);
    if (!ep) {
      return NextResponse.json({ error: 'Bölüm bulunamadı' }, { status: 404 });
    }

    if (ep.delete_token) {
      try {
        await fetch(`https://anonmp4api.xyz/delete/${ep.delete_token}`, { method: 'DELETE' });
      } catch {
        // Video silinemese bile DB kaydını sil
      }
    }

    await execute('DELETE FROM episodes WHERE id = $1', [episodeId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin/episode/[id]] DELETE error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}