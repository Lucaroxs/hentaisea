import { jwtVerify } from 'jose';

const CHALLENGE_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'hentaisea-super-secret-change-in-production'
);

function b642buf(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
}

function buf2b64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

export async function decryptRequest(body) {
  const { challenge, clientPub, iv, data } = body;
  if (!challenge || !clientPub || !iv || !data) throw new Error('Eksik alan.');

  const { payload } = await jwtVerify(challenge, CHALLENGE_SECRET);

  const privJwk = payload._p ?? payload.p;
  if (!privJwk) throw new Error('Geçersiz challenge.');

  const serverPrivKey = await crypto.subtle.importKey(
    'jwk', privJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']
  );
  const clientPubKey = await crypto.subtle.importKey(
    'raw', b642buf(clientPub), { name: 'ECDH', namedCurve: 'P-256' }, false, []
  );
  const sharedKey = await crypto.subtle.deriveKey(
    { name: 'ECDH', public: clientPubKey },
    serverPrivKey,
    { name: 'AES-GCM', length: 256 }, false, ['decrypt', 'encrypt']
  );

  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b642buf(iv) },
    sharedKey,
    b642buf(data)
  );

  return { payload: JSON.parse(new TextDecoder().decode(plainBuf)), sharedKey };
}

export async function encryptResponse(sharedKey, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    sharedKey,
    new TextEncoder().encode(JSON.stringify(obj))
  );
  return { iv: buf2b64(iv.buffer), data: buf2b64(cipher) };
}
