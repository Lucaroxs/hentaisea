import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const COOKIE_NAME = '__s';
const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'hentaisea-super-secret-change-in-production'
);

function buf2b64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function b642buf(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
}

async function getEncKey() {
  const raw = new TextEncoder().encode(
    (process.env.CLIENT_KEY || 'hs-client-key-32-chars-padded000').slice(0, 32).padEnd(32, '0')
  );
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function encryptSessionPayload(obj) {
  const key = await getEncKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(JSON.stringify(obj))
  );
  return buf2b64(iv.buffer) + '.' + buf2b64(cipher);
}

export async function decryptSessionPayload(blob) {
  const [ivB64, dataB64] = blob.split('.');
  if (!ivB64 || !dataB64) return null;
  const key = await getEncKey();
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b642buf(ivB64) },
    key,
    b642buf(dataB64)
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

export async function createSession(user) {
  const token = await new SignJWT({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .setJti(buf2b64(crypto.getRandomValues(new Uint8Array(16)).buffer))
    .sign(SECRET);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  return token;
}

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, SECRET);
    return payload;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
