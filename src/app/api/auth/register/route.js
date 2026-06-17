import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { queryOne, execute } from '@/lib/db';
import { decryptRequest, encryptResponse } from '@/lib/secureRequest';

export async function POST(request) {
  let sharedKey = null;
  try {
    const body = await request.json();
    const { payload, sharedKey: sk } = await decryptRequest(body);
    sharedKey = sk;

    const { username, email, password } = payload;

    if (!username || !email || !password) {
      const enc = await encryptResponse(sharedKey, { error: 'Tüm alanlar zorunludur.' });
      return NextResponse.json(enc, { status: 400 });
    }

    if (username.length < 3 || username.length > 32) {
      const enc = await encryptResponse(sharedKey, { error: 'Kullanıcı adı 3-32 karakter olmalıdır.' });
      return NextResponse.json(enc, { status: 400 });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      const enc = await encryptResponse(sharedKey, { error: 'Kullanıcı adı sadece harf, rakam ve _ içerebilir.' });
      return NextResponse.json(enc, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const enc = await encryptResponse(sharedKey, { error: 'Geçerli bir e-posta adresi girin.' });
      return NextResponse.json(enc, { status: 400 });
    }

    if (password.length < 6) {
      const enc = await encryptResponse(sharedKey, { error: 'Şifre en az 6 karakter olmalıdır.' });
      return NextResponse.json(enc, { status: 400 });
    }

    const existing = await queryOne('SELECT id FROM users WHERE username = $1 OR email = $2', [username, email]);
    if (existing) {
      const byUsername = await queryOne('SELECT id FROM users WHERE username = $1', [username]);
      const msg = byUsername ? 'Bu kullanıcı adı zaten kullanılıyor.' : 'Bu e-posta adresi zaten kayıtlı.';
      const enc = await encryptResponse(sharedKey, { error: msg });
      return NextResponse.json(enc, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await execute('INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3)', [username, email.toLowerCase(), passwordHash]);

    const enc = await encryptResponse(sharedKey, { success: true });
    return NextResponse.json(enc);
  } catch (err) {
    console.error('Register error:', err);
    if (sharedKey) {
      const enc = await encryptResponse(sharedKey, { error: 'Sunucu hatası.' });
      return NextResponse.json(enc, { status: 500 });
    }
    return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 });
  }
}