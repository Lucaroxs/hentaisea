import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSession } from '@/lib/auth';
import { queryOne, execute } from '@/lib/db';

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session?.id) {
      return NextResponse.json({ error: 'Oturum açık değil.' }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 });
    }

    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Tüm alanlar zorunludur.' }, { status: 400 });
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'Yeni şifre en az 6 karakter olmalı.' }, { status: 400 });
    }
    if (newPassword === currentPassword) {
      return NextResponse.json({ error: 'Yeni şifre mevcut şifre ile aynı olamaz.' }, { status: 400 });
    }

    const user = await queryOne('SELECT id, password_hash FROM users WHERE id = $1', [session.id]);

    if (!user) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 404 });
    }

    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) {
      return NextResponse.json({ error: 'Mevcut şifre hatalı.' }, { status: 400 });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await execute('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, session.id]);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Password change error:', err);
    return NextResponse.json({ error: 'Sunucu hatası.' }, { status: 500 });
  }
}