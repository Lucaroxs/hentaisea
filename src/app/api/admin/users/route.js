import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';
import { queryAll } from '@/lib/db';

export async function GET() {
  try {
    await requireRole('admin');
    const users = await queryAll(
      'SELECT id, username, email, role, is_active, created_at FROM users ORDER BY created_at DESC',
      []
    );
    return NextResponse.json({ users });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
