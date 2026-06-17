'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './AuthForm.module.css';
import SlideCaptcha from './SlideCaptcha';

const ENC = 'AES-GCM';

function buf2b64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function b642buf(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
}

async function generateClientKeyPair() {
  return crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
}

async function exportPublicKeyRaw(kp) {
  const raw = await crypto.subtle.exportKey('raw', kp.publicKey);
  return buf2b64(raw);
}

async function deriveSharedKey(privateKey, peerPubB64) {
  const peerRaw = b642buf(peerPubB64);
  const peerPub = await crypto.subtle.importKey(
    'raw', peerRaw, { name: 'ECDH', namedCurve: 'P-256' }, false, []
  );
  return crypto.subtle.deriveKey(
    { name: 'ECDH', public: peerPub },
    privateKey,
    { name: ENC, length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptPayload(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(obj));
  const cipher = await crypto.subtle.encrypt({ name: ENC, iv }, key, encoded);
  return { iv: buf2b64(iv.buffer), data: buf2b64(cipher) };
}

async function decryptPayload(key, iv, data) {
  const plain = await crypto.subtle.decrypt(
    { name: ENC, iv: b642buf(iv) },
    key,
    b642buf(data)
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

async function securePost(endpoint, payload) {
  const challengeRes = await fetch('/api/auth/challenge');
  if (!challengeRes.ok) throw new Error('Challenge alınamadı.');
  const { x } = await challengeRes.json();
  if (!x) throw new Error('Geçersiz challenge.');

  const { a: token, b: serverPub } = JSON.parse(atob(x));

  const clientPair = await generateClientKeyPair();
  const clientPubB64 = await exportPublicKeyRaw(clientPair);
  const sharedKey = await deriveSharedKey(clientPair.privateKey, serverPub);

  const encrypted = await encryptPayload(sharedKey, payload);

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      challenge: token,
      clientPub: clientPubB64,
      iv: encrypted.iv,
      data: encrypted.data,
    }),
  });

  const body = await res.json();

  if (body.iv && body.data) {
    const decrypted = await decryptPayload(sharedKey, body.iv, body.data);
    return { ok: res.ok, data: decrypted };
  }

  return { ok: res.ok, data: body };
}

export default function AuthForm({ mode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [captchaOk, setCaptchaOk] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleCaptchaVerify = useCallback((token) => {
    setCaptchaOk(true);
    setCaptchaToken(token || '');
  }, []);

  const handleCaptchaReset = useCallback(() => {
    setCaptchaOk(false);
    setCaptchaToken('');
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!captchaOk) { setError('Lütfen güvenlik doğrulamasını tamamlayın.'); return; }
    setLoading(true);
    try {
      if (mode === 'register') {
        const { ok, data } = await securePost('/api/auth/register', {
          username, email, password, captchaToken,
        });
        if (!ok) { setError(data.error || 'Kayıt başarısız.'); setCaptchaOk(false); }
        else { setSuccess('Kayıt başarılı! Yönlendiriliyorsunuz...'); setTimeout(() => router.push('/login'), 1400); }
      } else {
        const { ok, data } = await securePost('/api/auth/login', {
          identifier, password, captchaToken,
        });
        if (!ok) { setError(data.error || 'Giriş başarısız.'); setCaptchaOk(false); }
        else { setSuccess('Giriş başarılı!'); setTimeout(() => router.push('/'), 600); }
      }
    } catch {
      setError('Bağlantı hatası. Lütfen tekrar deneyin.');
      setCaptchaOk(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg} />
      <div className={styles.bgOverlay} />

      <div className={styles.card}>
        <Link href="/" className={styles.logo}>HentaiSea</Link>

        <div className={styles.tabs}>
          <Link href="/login" className={`${styles.tab} ${mode === 'login' ? styles.tabActive : ''}`}>
            Giriş Yap
          </Link>
          <Link href="/register" className={`${styles.tab} ${mode === 'register' ? styles.tabActive : ''}`}>
            Kayıt Ol
          </Link>
          <div className={`${styles.tabIndicator} ${mode === 'register' ? styles.tabIndicatorRight : ''}`} />
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-username">Kullanıcı Adı</label>
              <div className={styles.inputWrap}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
                <input id="auth-username" type="text" className={styles.input} placeholder="kullanici_adi" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={32} required />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-email">E-posta</label>
              <div className={styles.inputWrap}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <input id="auth-email" type="email" className={styles.input} placeholder="ornek@mail.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-identifier">Kullanıcı Adı veya E-posta</label>
              <div className={styles.inputWrap}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
                <input id="auth-identifier" type="text" className={styles.input} placeholder="kullanici_adi veya e-posta" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" required />
              </div>
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="auth-password">Şifre</label>
            <div className={styles.inputWrap}>
              <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input id="auth-password" type={showPassword ? 'text' : 'password'} className={styles.input} placeholder={mode === 'register' ? 'En az 6 karakter' : 'Şifreniz'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={mode === 'register' ? 6 : 1} required />
              <button type="button" className={styles.eyeBtn} onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Gizle' : 'Göster'}>
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <SlideCaptcha onVerify={handleCaptchaVerify} onReset={handleCaptchaReset} />

          {error && (
            <div className={styles.alertError} role="alert">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}
          {success && (
            <div className={styles.alertSuccess} role="status">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {success}
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? <span className={styles.spinner} /> : mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>
        </form>

        <p className={styles.switchText}>
          {mode === 'login' ? (
            <>Hesabın yok mu?{' '}<Link href="/register" className={styles.switchLink}>Kayıt Ol</Link></>
          ) : (
            <>Zaten hesabın var mı?{' '}<Link href="/login" className={styles.switchLink}>Giriş Yap</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
