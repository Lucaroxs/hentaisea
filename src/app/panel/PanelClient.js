'use client';

import { useState, useRef } from 'react';
import ProfileSidebar from '@/components/ProfileSidebar/ProfileSidebar';
import styles from './panel.module.css';

const TABS = [
  { id: 'anime', label: 'Anime Ekle' },
  { id: 'season', label: 'Sezon Ekle' },
  { id: 'episode', label: 'Bölüm Ekle' },
];

/* ── Anime Ekle ─── */
function AnimeForm({ categories, onSuccess }) {
  const [form, setForm] = useState({
    id: '', title: '', imageUrl: '', backdropUrl: '', score: '8.5',
    description: '', genres: '', status: 'ongoing',
  });
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function toggleCategory(catId) {
    setSelectedCategories(prev => 
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true); setMsg('');
    try {
      const res = await fetch('/api/panel/anime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, categoryIds: selectedCategories }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hata');
      setMsg('✓ Anime eklendi!');
      setForm({ id: '', title: '', imageUrl: '', backdropUrl: '', score: '8.5', description: '', genres: '', status: 'ongoing' });
      setSelectedCategories([]);
      onSuccess?.();
    } catch (err) {
      setMsg('✗ ' + err.message);
    } finally { setLoading(false); }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.row2}>
        <div className={styles.field}>
          <label className={styles.label}>Slug (ID) *</label>
          <input className={styles.input} value={form.id} onChange={e => set('id', e.target.value)} placeholder="jujutsu-kaisen" required />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Başlık *</label>
          <input className={styles.input} value={form.title} onChange={e => set('title', e.target.value)} placeholder="Jujutsu Kaisen" required />
        </div>
      </div>
      <div className={styles.row2}>
        <div className={styles.field}>
          <label className={styles.label}>Poster URL *</label>
          <input className={styles.input} value={form.imageUrl} onChange={e => set('imageUrl', e.target.value)} placeholder="https://..." required />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Backdrop URL</label>
          <input className={styles.input} value={form.backdropUrl} onChange={e => set('backdropUrl', e.target.value)} placeholder="https://..." />
        </div>
      </div>
      <div className={styles.row3}>
        <div className={styles.field}>
          <label className={styles.label}>Puan</label>
          <input className={styles.input} type="number" step="0.1" min="0" max="10" value={form.score} onChange={e => set('score', e.target.value)} />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Durum</label>
          <select className={styles.input} value={form.status} onChange={e => set('status', e.target.value)}>
            <option value="ongoing">Devam Ediyor</option>
            <option value="completed">Tamamlandı</option>
            <option value="upcoming">Yakında</option>
          </select>
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Türler (virgülle)</label>
          <input className={styles.input} value={form.genres} onChange={e => set('genres', e.target.value)} placeholder="Aksiyon, Fantezi" />
        </div>
      </div>
      <div className={styles.field}>
        <label className={styles.label}>Açıklama</label>
        <textarea className={styles.textarea} value={form.description} onChange={e => set('description', e.target.value)} rows={3} placeholder="Anime hakkında kısa açıklama..." />
      </div>
      
      {/* Kategori Seçimi */}
      {categories && categories.length > 0 && (
        <div className={styles.field}>
          <label className={styles.label}>Kategoriler</label>
          <div className={styles.categoryCheckboxes}>
            {categories.map(cat => (
              <label key={cat.id} className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.id)}
                  onChange={() => toggleCategory(cat.id)}
                  className={styles.checkbox}
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
      
      {msg && <p className={msg.startsWith('✓') ? styles.success : styles.error}>{msg}</p>}
      <button type="submit" className={styles.btn} disabled={loading}>
        {loading ? 'Ekleniyor…' : 'Anime Ekle'}
      </button>
    </form>
  );
}

/* ── Sezon Ekle ─── */
function SeasonForm({ animes, onSuccess }) {
  const [form, setForm] = useState({ animeId: '', seasonNumber: '1', title: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setLoading(true); setMsg('');
    try {
      const res = await fetch('/api/panel/season', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hata');
      setMsg('✓ Sezon eklendi!');
      setForm({ animeId: '', seasonNumber: '1', title: '' });
      onSuccess?.();
    } catch (err) {
      setMsg('✗ ' + err.message);
    } finally { setLoading(false); }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.row2}>
        <div className={styles.field}>
          <label className={styles.label}>Anime *</label>
          <select className={styles.input} value={form.animeId} onChange={e => set('animeId', e.target.value)} required>
            <option value="">Anime seç…</option>
            {animes.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Sezon No *</label>
          <input className={styles.input} type="number" min="1" value={form.seasonNumber} onChange={e => set('seasonNumber', e.target.value)} required />
        </div>
      </div>
      <div className={styles.field}>
        <label className={styles.label}>Sezon Başlığı (opsiyonel)</label>
        <input className={styles.input} value={form.title} onChange={e => set('title', e.target.value)} placeholder="1. Sezon" />
      </div>
      {msg && <p className={msg.startsWith('✓') ? styles.success : styles.error}>{msg}</p>}
      <button type="submit" className={styles.btn} disabled={loading}>
        {loading ? 'Ekleniyor…' : 'Sezon Ekle'}
      </button>
    </form>
  );
}

/* ── Bölüm Ekle ─── */
function EpisodeForm({ animes, seasons }) {
  const [animeId, setAnimeId] = useState('');
  const [form, setForm] = useState({ seasonId: '', episodeNumber: '1', title: '', videoUrl: '' });
  const [fetching, setFetching] = useState(false);
  const [videoInfo, setVideoInfo] = useState(null);
  const [msg, setMsg] = useState('');

  const filteredSeasons = seasons.filter(s => s.anime_id === animeId);
  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  // AnonMP4 linkinden video ID'sini çıkar
  function extractVideoId(url) {
    // https://anonmp4.help/v/S98C7WpVfSrQupC -> S98C7WpVfSrQupC
    // https://anonmp4.to/v/NLEusIzEvLs3s3B -> NLEusIzEvLs3s3B
    const match = url.match(/\/v\/([A-Za-z0-9]+)/);
    return match ? match[1] : null;
  }

  // Video bilgilerini AnonMP4 API'den çek
  async function fetchVideoInfo() {
    const videoId = extractVideoId(form.videoUrl);
    if (!videoId) {
      setMsg('✗ Geçersiz AnonMP4 linki. Örnek: https://anonmp4.help/v/S98C7WpVfSrQupC');
      return;
    }

    setFetching(true);
    setMsg('Video bilgileri çekiliyor…');
    try {
      const res = await fetch(`/api/anonmp4/info?videoId=${videoId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Video bilgileri alınamadı');
      
      setVideoInfo(data);
      setMsg(`✓ Video bulundu: ${data.title || 'Başlıksız'} (${data.duration || 'Bilinmeyen süre'})`);
    } catch (err) {
      setMsg('✗ ' + err.message);
      setVideoInfo(null);
    } finally {
      setFetching(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.videoUrl.trim()) { setMsg('✗ Video linki girmelisin'); return; }
    if (!videoInfo) { setMsg('✗ Önce video bilgilerini çekmelisin'); return; }

    setFetching(true); setMsg('');
    try {
      const videoId = extractVideoId(form.videoUrl);
      const res = await fetch('/api/panel/episode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animeId,
          seasonId: form.seasonId || null,
          episodeNumber: form.episodeNumber,
          title: form.title,
          videoUrl: form.videoUrl.trim(),
          videoId: videoId,
          thumbnail: videoInfo.thumbnail || null,
          duration: videoInfo.duration || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hata');

      setMsg('✓ Bölüm eklendi!');
      setForm({ seasonId: '', episodeNumber: '1', title: '', videoUrl: '' });
      setVideoInfo(null);
    } catch (err) {
      setMsg('✗ ' + err.message);
    } finally { setFetching(false); }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.row2}>
        <div className={styles.field}>
          <label className={styles.label}>Anime *</label>
          <select className={styles.input} value={animeId} onChange={e => setAnimeId(e.target.value)} required>
            <option value="">Anime seç…</option>
            {animes.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Sezon</label>
          <select className={styles.input} value={form.seasonId} onChange={e => set('seasonId', e.target.value)} disabled={!animeId}>
            <option value="">Sezon yok</option>
            {filteredSeasons.map(s => (
              <option key={s.id} value={s.id}>{s.title || `${s.season_number}. Sezon`}</option>
            ))}
          </select>
        </div>
      </div>
      <div className={styles.row2}>
        <div className={styles.field}>
          <label className={styles.label}>Bölüm No *</label>
          <input className={styles.input} type="number" min="1" value={form.episodeNumber} onChange={e => set('episodeNumber', e.target.value)} required />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Bölüm Başlığı</label>
          <input className={styles.input} value={form.title} onChange={e => set('title', e.target.value)} placeholder="1. Bölüm" />
        </div>
      </div>
      
      {/* Video Linki Girişi */}
      <div className={styles.field}>
        <label className={styles.label}>AnonMP4 Video Linki *</label>
        <div className={styles.videoUrlRow}>
          <input
            className={styles.input}
            value={form.videoUrl}
            onChange={e => { set('videoUrl', e.target.value); setVideoInfo(null); }}
            placeholder="https://anonmp4.help/v/S98C7WpVfSrQupC"
            required
          />
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={fetchVideoInfo}
            disabled={fetching || !form.videoUrl.trim()}
          >
            {fetching ? '…' : 'Bilgi Çek'}
          </button>
        </div>
        <span className={styles.hint}>AnonMP4, anonmp4.to, anonmp4.help gibi linkleri destekler</span>
      </div>

      {/* Video Bilgileri Önizleme */}
      {videoInfo && (
        <div className={styles.videoPreview}>
          {videoInfo.thumbnail && (
            <img src={videoInfo.thumbnail} alt="Thumbnail" className={styles.videoThumbnail} />
          )}
          <div className={styles.videoDetails}>
            <div className={styles.videoTitle}>{videoInfo.title || 'Başlıksız'}</div>
            <div className={styles.videoMeta}>
              {videoInfo.duration && <span>Süre: {videoInfo.duration}</span>}
              {videoInfo.status && <span>Durum: {videoInfo.status}</span>}
            </div>
          </div>
        </div>
      )}

      {msg && <p className={msg.startsWith('✓') ? styles.success : styles.error}>{msg}</p>}
      <button type="submit" className={styles.btn} disabled={fetching || !animeId || !videoInfo}>
        {fetching ? 'İşleniyor…' : 'Bölüm Ekle'}
      </button>
    </form>
  );
}

/* ── Ana Panel ─── */
export default function PanelClient({ profile, user, animes: initialAnimes, seasons: initialSeasons, categories }) {
  const [tab, setTab] = useState('anime');
  const [animes, setAnimes] = useState(initialAnimes);
  const [seasons, setSeasons] = useState(initialSeasons);

  async function refreshData() {
    // Anime ve sezon listelerini yenile
    const [a, s] = await Promise.all([
      fetch('/api/panel/anime').then(r => r.json()),
      fetch('/api/panel/season').then(r => r.json()),
    ]);
    if (a.animes) setAnimes(a.animes);
    if (s.seasons) setSeasons(s.seasons);
  }

  const bannerStyle = {
    backgroundImage: profile?.bannerImage || undefined,
    background: profile?.bannerGradient || profile?.bannerImage || undefined,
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
          {profile && (
            <ProfileSidebar
              user={{
                username: profile.username,
                email: profile.email,
                avatar_url: profile.avatarUrl,
                role: profile.role,
              }}
            />
          )}

          <div className={styles.main}>
            <div className={styles.header}>
              <h1 className={styles.title}>İçerik Paneli</h1>
              <p className={styles.subtitle}>Anime, sezon ve bölüm yönetimi</p>
            </div>

            <div className={styles.tabs}>
              {TABS.map(t => (
                <button
                  key={t.id}
                  className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className={styles.card}>
              {tab === 'anime' && <AnimeForm categories={categories} onSuccess={refreshData} />}
              {tab === 'season' && <SeasonForm animes={animes} onSuccess={refreshData} />}
              {tab === 'episode' && <EpisodeForm animes={animes} seasons={seasons} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
