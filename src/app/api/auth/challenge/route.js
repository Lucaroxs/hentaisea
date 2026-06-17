import { NextResponse } from 'next/server';
import { SignJWT } from 'jose';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'hentaisea-super-secret-change-in-production'
);

function buf2b64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

export async function GET() {
  try {
    const pair = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']
    );
    const pubRaw = await crypto.subtle.exportKey('raw', pair.publicKey);
    const privJwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
    const jti = buf2b64(crypto.getRandomValues(new Uint8Array(24)).buffer);
    const seed = buf2b64(crypto.getRandomValues(new Uint8Array(32)).buffer);

    const token = await new SignJWT({ _p: privJwk, _s: seed })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('2m')
      .setJti(jti)
      .sign(SECRET);

    const pub = buf2b64(pubRaw);
    const noise = buf2b64(crypto.getRandomValues(new Uint8Array(48)).buffer);

    const raw = btoa(JSON.stringify({ a: token, b: pub, c: noise, d: jti }));

    return NextResponse.json({ x: raw });
  } catch {
    return NextResponse.json({ x: '' }, { status: 500 });
  }
}
