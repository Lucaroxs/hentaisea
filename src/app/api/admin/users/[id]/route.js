import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { execute, queryOne } from '@/lib/db';

export async function PATCH(req, { params }) {
  try {
    await requireRole('admin');
    const { id } = await params;
    const userId = parseInt(id);
    const body = await req.json();

    const updates = [];
    const vals = [];
    let idx = 1;

    if (body.role !== undefined) {
      const validRoles = ['member', 'uploader', 'admin'];
      if (!validRoles.includes(body.role)) {
        return NextResponse.json({ error: 'Geçersiz rol' }, { status: 400 });
      }
      updates.push(`role = $${idx++}`);
      vals.push(body.role);
    }

    if (body.is_active !== undefined) {
      updates.push(`is_active = $${idx++}`);
      vals.push(body.is_active ? true : false);
    }

    if (!updates.length) {
      return NextResponse.json({ error: 'Güncelleme yok' }, { status: 400 });
    }

    vals.push(userId);
    await execute(`UPDATE users SET ${updates.join(', ')} WHERE id = $${idx}`, vals);
    const updated = await queryOne('SELECT id, username, email, role, is_active FROM users WHERE id = $1', [userId]);
    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error('[admin/users/[id]] PATCH error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await requireRole('admin');
    const { id } = await params;
    const userId = parseInt(id);
    if (userId === session.id) {
      return NextResponse.json({ error: 'Kendini silemezsin' }, { status: 400 });
    }
    await execute('DELETE FROM users WHERE id = $1', [userId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin/users/[id]] DELETE error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}