const ENC = 'AES-GCM';
const KEY_LEN = 256;
const IV_LEN = 12;

function buf2b64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function b642buf(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
}

export async function generateECDHKeyPair() {
  return crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
}

export async function exportPublicKey(keyPair) {
  const raw = await crypto.subtle.exportKey('raw', keyPair.publicKey);
  return buf2b64(raw);
}

export async function deriveAESKey(privateKey, peerPublicKeyB64) {
  const peerRaw = b642buf(peerPublicKeyB64);
  const peerPublicKey = await crypto.subtle.importKey(
    'raw', peerRaw, { name: 'ECDH', namedCurve: 'P-256' }, false, []
  );
  return crypto.subtle.deriveKey(
    { name: 'ECDH', public: peerPublicKey },
    privateKey,
    { name: ENC, length: KEY_LEN },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function importAESKey(rawB64) {
  const raw = b642buf(rawB64);
  return crypto.subtle.importKey('raw', raw, { name: ENC, length: KEY_LEN }, false, ['encrypt', 'decrypt']);
}

export async function exportAESKey(key) {
  const raw = await crypto.subtle.exportKey('raw', key);
  return buf2b64(raw);
}

export async function generateAESKey() {
  return crypto.subtle.generateKey({ name: ENC, length: KEY_LEN }, true, ['encrypt', 'decrypt']);
}

export async function encrypt(key, plaintext) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LEN));
  const encoded = new TextEncoder().encode(
    typeof plaintext === 'string' ? plaintext : JSON.stringify(plaintext)
  );
  const ciphertext = await crypto.subtle.encrypt({ name: ENC, iv }, key, encoded);
  return {
    iv: buf2b64(iv.buffer),
    data: buf2b64(ciphertext),
  };
}

export async function decrypt(key, iv, data) {
  const plainBuf = await crypto.subtle.decrypt(
    { name: ENC, iv: b642buf(iv) },
    key,
    b642buf(data)
  );
  return new TextDecoder().decode(plainBuf);
}
