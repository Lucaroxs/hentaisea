'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import styles from './Navbar.module.css';
import siteConfig from '@/config/site.json';

function b642buf(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
}

async function decryptSession(blob) {
  const [ivB64, dataB64] = blob.split('.');
  if (!ivB64 || !dataB64) return null;
  try {
    const secret = process.env.NEXT_PUBLIC_CLIENT_KEY || 'hs-client-key-32-chars-padded000';
    const keyRaw = new TextEncoder().encode(secret.slice(0, 32).padEnd(32, '0'));
    const key = await crypto.subtle.importKey('raw', keyRaw, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b642buf(ivB64) }, key, b642buf(dataB64));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    return null;
  }
}

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then(async (data) => {
        if (data.d) {
          const parsed = await decryptSession(data.d);
          setUser(parsed?.s === 1 ? parsed.u : null);
        } else {
          setUser(null);
        }
        setSessionLoaded(true);
      })
      .catch(() => setSessionLoaded(true));
  }, [pathname]);

  useEffect(() => {
    function onClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsDropdownOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'Escape') { searchRef.current?.blur(); setIsDropdownOpen(false); }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setIsDropdownOpen(false);
    router.push('/');
    router.refresh();
  }

  return (
    <nav className={styles.navbar} id="main-navbar">
      <div className={styles.navLeft}>
        <Link href="/" className={styles.logo} id="nav-logo">
          <span className={styles.logoText}>{siteConfig.siteName}</span>
        </Link>
      </div>

      <div className={styles.navCenter}>
        <div className={styles.searchWrapper}>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input ref={searchRef} type="text" className={styles.searchInput} placeholder="Anime ara..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} id="nav-search-input" />
          <button className={styles.searchBtnMobile} id="nav-search-btn-mobile" type="button">Ara</button>
        </div>
      </div>

      <div className={styles.navRight}>
        {!sessionLoaded ? (
          <div className={styles.sessionSkeleton} />
        ) : !user ? (
          <>
            <Link href="/login" className={styles.btnLogin}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              <span>Giriş Yap</span>
            </Link>
            <Link href="/register" className={styles.btnRegister}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
              </svg>
              Kayıt Ol
            </Link>
          </>
        ) : (
          <div className={styles.userMenu} ref={dropdownRef}>
            <button className={styles.userButton} onClick={() => setIsDropdownOpen((v) => !v)} type="button">
              <div className={styles.userAvatar}>
                {user.avatarUrl ? (
                  <Image src={user.avatarUrl} alt="" width={34} height={34} className={styles.userAvatarImg} />
                ) : (
                  <svg className={styles.userAvatarIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                  </svg>
                )}
              </div>
              <span className={styles.userName}>{user.username}</span>
              <svg className={`${styles.userChevron} ${isDropdownOpen ? styles.userChevronOpen : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <div className={`${styles.dropdown} ${isDropdownOpen ? styles.dropdownOpen : ''}`}>
              <div className={styles.dropdownHeader}>
                <div className={styles.dropdownName}>{user.username}</div>
                <div className={styles.dropdownEmail}>{user.email}</div>
              </div>

              <Link href="/profil" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>
                <svg className={styles.dropdownItemIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
                Profilim
              </Link>

              <Link href="/ayarlar" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>
                <svg className={styles.dropdownItemIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
                Ayarlar
              </Link>

              {(user.role === 'uploader' || user.role === 'admin') && (
                <>
                  <div className={styles.dropdownDivider} />
                  <Link href="/panel" className={`${styles.dropdownItem} ${styles.dropdownItemAccent}`} onClick={() => setIsDropdownOpen(false)}>
                    <svg className={styles.dropdownItemIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                    </svg>
                    Panel
                  </Link>
                </>
              )}

              {user.role === 'admin' && (
                <Link href="/admin" className={`${styles.dropdownItem} ${styles.dropdownItemAdmin}`} onClick={() => setIsDropdownOpen(false)}>
                  <svg className={styles.dropdownItemIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                  </svg>
                  Admin Paneli
                </Link>
              )}

              <div className={styles.dropdownDivider} />

              <button className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`} onClick={handleLogout} type="button">
                <svg className={styles.dropdownItemIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Çıkış Yap
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
