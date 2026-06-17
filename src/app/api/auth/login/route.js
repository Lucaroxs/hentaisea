import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { queryOne } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { decryptRequest, encryptResponse } from '@/lib/secureRequest';

export async function POST(request) {
  let sharedKey = null;
  try {
    const body = await request.json();
    const { payload, sharedKey: sk } = await decryptRequest(body);
    sharedKey = sk;

    const { identifier, password } = payload;

    if (!identifier || !password) {
      const enc = await encryptResponse(sharedKey, { error: 'Tüm alanlar zorunludur.' });
      return NextResponse.json(enc, { status: 400 });
    }

const user = await queryOne(
      'SELECT id, username, email, password_hash, role, is_active FROM users WHERE username = $1 OR email = $2',
      [identifier, identifier.toLowerCase()]
    );

    if (!user) {
      const enc = await encryptResponse(sharedKey, { error: 'Kullanıcı adı, e-posta veya şifre hatalı.' });
      return NextResponse.json(enc, { status: 401 });
    }

    if (!user.is_active) {
      const enc = await encryptResponse(sharedKey, { error: 'Hesabınız askıya alınmış.' });
      return NextResponse.json(enc, { status: 403 });
    }

    if (!(await bcrypt.compare(password, user.password_hash))) {
      const enc = await encryptResponse(sharedKey, { error: 'Kullanıcı adı, e-posta veya şifre hatalı.' });
      return NextResponse.json(enc, { status: 401 });
    }

    await createSession(user);

    const enc = await encryptResponse(sharedKey, {
      success: true,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
    return NextResponse.json(enc);
  } catch (err) {
    console.error('Login error:', err);
    if (sharedKey) {
      const enc = await encryptResponse(sharedKey, { error: 'Sunucu hatası.' });
      return NextResponse.json(enc, { status: 500 });
    }
    return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 });
  }
}