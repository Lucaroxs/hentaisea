'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProfileSidebar from '@/components/ProfileSidebar/ProfileSidebar';
import styles from './profile.module.css';

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });
}

function PresetThumb({ preset, type, selected, onSelect }) {
  const isBanner = type === 'banner';
  const style = isBanner
    ? {
        backgroundImage: preset.src ? `url(${preset.src})` : undefined,
        background: preset.gradient || undefined,
      }
    : undefined;

  return (
    <button
      type="button"
      className={`${styles.presetCard} ${selected ? styles.presetCardActive : ''}`}
      onClick={() => onSelect(preset.id)}
      aria-pressed={selected}
      aria-label={preset.label}
    >
      {isBanner ? (
        <span className={styles.presetBanner} style={style} />
      ) : (
        <span className={styles.presetAvatar}>
          <Image src={preset.src} alt="" fill sizes="80px" className={styles.presetAvatarImg} />
        </span>
      )}
      <span className={styles.presetLabel}>{preset.label}</span>
    </button>
  );
}

export default function ProfileClient({ initialData }) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialData.profile);
  const [recentWatch] = useState(initialData.recentWatch || []);
  const [presets] = useState(initialData.presets);
  const [bio, setBio] = useState(profile.bio || '');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  }, []);

  async function patchProfile(body) {
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kaydedilemedi.');
      setProfile(data.profile);
      router.refresh();
      showToast('Profil güncellendi');
      return data.profile;
    } catch (e) {
      showToast(e.message || 'Hata oluştu');
      return null;
    } finally {
      setSaving(false);
    }
  }

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'avatar');

    try {
      const res = await fetch('/api/profile/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Yüklenemedi.');
      await patchProfile({ avatarPreset: data.url });
    } catch (err) {
      showToast(err.message || 'Yükleme başarısız.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleBannerChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'banner');

    try {
      const res = await fetch('/api/profile/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Yüklenemedi.');
      await patchProfile({ bannerPreset: data.url });
    } catch (err) {
      showToast(err.message || 'Yükleme başarısız.');
    } finally {
      setUploadingBanner(false);
    }
  };

  async function saveBio() {
    if (bio === (profile.bio || '')) return;
    await patchProfile({ bio });
  }

  const bannerStyle = {
    backgroundImage: profile.bannerImage || undefined,
    background: profile.bannerGradient || profile.bannerImage || undefined,
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroBanner} style={bannerStyle} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroGlow} />
      </div>

      <div className={styles.container}>
        <div className={styles.shell}>
          <ProfileSidebar
            user={{
              username: profile.username,
              email: profile.email,
              avatar_url: profile.avatarUrl,
              role: profile.role,
            }}
          />

          <div className={styles.main}>
            <div className={styles.profileCard}>
              <div className={styles.avatarWrap}>
                <div className={styles.avatarRing}>
                  <Image
                    src={profile.avatarUrl}
                    alt=""
                    width={128}
                    height={128}
                    className={styles.avatarImg}
                    priority
                  />
                </div>
                <span className={styles.roleBadge}>{profile.role === 'admin' ? 'Admin' : 'Üye'}</span>
              </div>

              <div className={styles.profileMeta}>
                <h1 className={styles.username}>{profile.username}</h1>
                <p className={styles.email}>{profile.email}</p>
                <p className={styles.joined}>Üyelik · {formatDate(profile.createdAt)}</p>
              </div>

              <div className={styles.statsRow}>
                <div className={styles.stat}>
                  <span className={styles.statValue}>{profile.stats.watchedCount}</span>
                  <span className={styles.statLabel}>İzlenen</span>
                </div>
                <div className={styles.statDivider} />
                <div className={styles.stat}>
                  <span className={styles.statValue}>{Math.floor(profile.stats.watchedCount * 0.4)}s</span>
                  <span className={styles.statLabel}>İzleme Süresi</span>
                </div>
                <div className={styles.statDivider} />
                <div className={styles.stat}>
                  <span className={styles.statValue}>Lvl {Math.floor(profile.stats.watchedCount / 3) + 1}</span>
                  <span className={styles.statLabel}>Seviye</span>
                </div>
              </div>
            </div>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Seviye Gelişimi</h2>
              <div className={styles.xpCard}>
                <div className={styles.xpHeader}>
                  <span className={styles.xpLabel}>
                    Seviye {Math.floor(profile.stats.watchedCount / 3) + 1}
                  </span>
                  <span className={styles.xpText}>
                    {(profile.stats.watchedCount % 3)} / 3 İzleme (Sonraki Seviyeye %{Math.round(((profile.stats.watchedCount % 3) / 3) * 100)})
                  </span>
                </div>
                <div className={styles.xpBarContainer}>
                  <div
                    className={styles.xpBarFill}
                    style={{ width: `${Math.max(8, ((profile.stats.watchedCount % 3) / 3) * 100)}%` }}
                  />
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Kazanılan Rozetler</h2>
              <div className={styles.badgeRow}>
                <span className={styles.customBadge}>Onaylı Üye</span>
                {profile.stats.watchedCount >= 0 && <span className={styles.customBadge}>Çaylak</span>}
                {profile.stats.watchedCount >= 3 && <span className={styles.customBadge}>Koleksiyoncu</span>}
                {profile.stats.watchedCount >= 6 && <span className={styles.customBadge}>Kıdemli</span>}
                {profile.stats.watchedCount >= 10 && <span className={styles.customBadge}>Efsane</span>}
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Hakkımda</h2>
              <textarea
                className={styles.bioInput}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                onBlur={saveBio}
                placeholder="Kendini kısaca tanıt..."
                maxLength={280}
                rows={3}
              />
              <span className={styles.bioCount}>{bio.length}/280</span>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Profil Resmi</h2>
              <p className={styles.sectionHint}>Kendi profil resminizi yükleyin (JPG, PNG veya WEBP)</p>
              <div className={styles.uploadContainer}>
                <label className={styles.uploadButton}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  {uploadingAvatar ? 'Yükleniyor...' : 'Profil Resmi Yükle'}
                  <input type="file" accept="image/*" onChange={handleAvatarChange} disabled={uploadingAvatar} style={{ display: 'none' }} />
                </label>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Profil Banneri</h2>
              <p className={styles.sectionHint}>Kendi profil bannerınızı yükleyin (Görsel veya GIF)</p>
              <div className={styles.uploadContainer}>
                <label className={styles.uploadButton}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  {uploadingBanner ? 'Yükleniyor...' : 'Banner Yükle'}
                  <input type="file" accept="image/*" onChange={handleBannerChange} disabled={uploadingBanner} style={{ display: 'none' }} />
                </label>
              </div>
            </section>


            {recentWatch.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Son İzlediklerin</h2>
                <div className={styles.watchGrid}>
                  {recentWatch.map((anime) => (
                    <Link key={anime.id} href={`/watch/${anime.id}`} className={styles.watchCard}>
                      <Image src={anime.image} alt="" fill sizes="120px" className={styles.watchImg} />
                      <div className={styles.watchInfo}>
                        <span className={styles.watchTitle}>{anime.title}</span>
                        <span className={styles.watchMeta}>{anime.episode}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {toast && <div className={styles.toast} role="status">{toast}</div>}
      {saving && <div className={styles.savingBar} />}
    </div>
  );
}
