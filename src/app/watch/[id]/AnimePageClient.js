'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './anime.module.css';

/* ── Episode List ─────────────────────────────────── */
function EpisodeList({ episodes, animeId }) {
  if (!episodes || episodes.length === 0) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="32" height="32">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
        </span>
        <p>Henüz bölüm eklenmedi.</p>
      </div>
    );
  }

  // Group by season
  const grouped = episodes.reduce((acc, ep) => {
    const key = ep.season_number ? `${ep.season_number}. Sezon` : 'Bölümler';
    if (!acc[key]) acc[key] = [];
    acc[key].push(ep);
    return acc;
  }, {});

  return (
    <div className={styles.episodeSections}>
      {Object.entries(grouped).map(([season, eps]) => (
        <div key={season} className={styles.seasonGroup}>
          <h3 className={styles.seasonTitle}>{season}</h3>
          <div className={styles.episodeList}>
            {eps.map((ep) => (
              <div key={ep.id} className={styles.episodeRow}>
                <div className={styles.epNum}>{ep.episode_number}</div>
                <div className={styles.epInfo}>
                  <span className={styles.epTitle}>{ep.title || `${ep.episode_number}. Bölüm`}</span>
                </div>
                <a
                  href={ep.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.epPlayBtn}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  İzle
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Related Grid ─────────────────────────────────── */
function RelatedGrid({ related }) {
  if (!related || related.length === 0) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="32" height="32">
            <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
            <line x1="7" y1="2" x2="7" y2="22" />
            <line x1="17" y1="2" x2="17" y2="22" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <line x1="2" y1="7" x2="7" y2="7" />
            <line x1="2" y1="17" x2="7" y2="17" />
            <line x1="17" y1="17" x2="22" y2="17" />
            <line x1="17" y1="7" x2="22" y2="7" />
          </svg>
        </span>
        <p>Önerilecek anime bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className={styles.relatedGrid}>
      {related.map((r) => (
        <Link key={r.id} href={`/watch/${r.id}`} className={styles.relCard} draggable="false">
          <div className={styles.relPoster}>
            <Image src={r.image} alt="" fill sizes="160px" className={styles.relImg} draggable={false} />
            <div className={styles.relOverlay} />
            <div className={styles.relMeta}>
              <span className={styles.relScore}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="10" height="10" style={{ marginRight: '4px', display: 'inline-block', verticalAlign: 'middle' }}>
                  <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
                {r.score}
              </span>
            </div>
          </div>
          <div className={styles.relInfo}>
            <span className={styles.relTitle}>{r.title}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

/* ── Comment System ───────────────────────────────── */
function CommentSection({ animeId, currentUser }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    fetch(`/api/comments?animeId=${animeId}`)
      .then(r => r.json())
      .then(d => setComments(d.comments || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [animeId]);

  async function postComment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true); setError('');
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animeId, content: text.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hata');
      setComments(c => [data.comment, ...c]);
      setText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    } catch (err) {
      setError(err.message || 'Yorum gönderilemedi');
    } finally { setPosting(false); }
  }

  function autoResize(e) {
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
    setText(e.target.value);
  }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Az önce';
    if (m < 60) return `${m} dk önce`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} saat önce`;
    const d = Math.floor(h / 24);
    return `${d} gün önce`;
  }

  return (
    <div className={styles.commentSection}>
      {/* Post form */}
      {currentUser ? (
        <form className={styles.commentForm} onSubmit={postComment}>
          <div className={styles.commentAvatar}>
            {(currentUser.username || 'U').slice(0, 1).toUpperCase()}
          </div>
          <div className={styles.commentInputWrap}>
            <textarea
              ref={textareaRef}
              className={styles.commentInput}
              value={text}
              onChange={autoResize}
              placeholder="Yorum yaz…"
              rows={1}
              maxLength={500}
            />
            <div className={styles.commentActions}>
              <span className={styles.commentCount}>{text.length}/500</span>
              <button type="submit" className={styles.commentBtn} disabled={posting || !text.trim()}>
                {posting ? 'Gönderiliyor…' : 'Gönder'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className={styles.loginPrompt}>
          <Link href="/login" className={styles.loginLink}>Giriş yap</Link> yorum yapabilmek için.
        </div>
      )}
      {error && <p className={styles.commentError}>{error}</p>}

      {/* Comment list */}
      <div className={styles.commentList}>
        {loading ? (
          <div className={styles.commentLoading}>Yorumlar yükleniyor…</div>
        ) : comments.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="32" height="32">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <p>İlk yorumu sen yap!</p>
          </div>
        ) : (
          comments.map((c) => (
            <div key={c.id} className={styles.commentItem}>
              <div className={styles.commentAvatarSm}>
                {(c.username || 'U').slice(0, 1).toUpperCase()}
              </div>
              <div className={styles.commentBody}>
                <div className={styles.commentMeta}>
                  <span className={styles.commentUsername}>{c.username}</span>
                  <span className={styles.commentTime}>{timeAgo(c.created_at)}</span>
                </div>
                <p className={styles.commentText}>{c.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ── Main Component ───────────────────────────────── */
export default function AnimePageClient({ anime, related, episodes, currentUser }) {
  const [tab, setTab] = useState('episodes');
  const backdrop = anime.backdrop || anime.image;
  const genres = anime.genres ? anime.genres.split(',').map(g => g.trim()).filter(Boolean) : [];

  const TABS = [
    { id: 'episodes', label: 'Bölümler', count: episodes?.length || 0 },
    { id: 'related', label: 'Önerilenler', count: related?.length || 0 },
    { id: 'comments', label: 'Yorumlar' },
  ];

  return (
    <div className={styles.page}>
      {/* Hero backdrop */}
      <div className={styles.hero}>
        <div className={styles.heroBackdrop} style={{ backgroundImage: `url(${backdrop})` }} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroBottom} />
      </div>

      <div className={styles.container}>
        {/* Header card */}
        <div className={styles.headerCard}>
          <div className={styles.posterWrap}>
            <Image
              src={anime.image}
              alt={anime.title}
              fill
              sizes="220px"
              className={styles.posterImg}
              priority
            />
          </div>

          <div className={styles.headerInfo}>
            <div className={styles.metaTop}>
              <span className={styles.scoreBadge}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12">
                  <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
                {anime.score}
              </span>
              {episodes?.length > 0 && (
                <>
                  <span className={styles.dot} />
                  <span className={styles.metaItem}>{episodes.length} Bölüm</span>
                </>
              )}
              <span className={styles.dot} />
              <span className={styles.metaItem}>HD · Altyazılı</span>
            </div>

            <h1 className={styles.title}>{anime.title}</h1>

            {genres.length > 0 && (
              <div className={styles.genreRow}>
                {genres.map((g) => (
                  <span key={g} className={styles.genre}>{g}</span>
                ))}
              </div>
            )}

            {anime.description && (
              <p className={styles.description}>{anime.description}</p>
            )}

            <div className={styles.actions}>
              {episodes?.length > 0 ? (
                <a
                  href={episodes[0]?.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPlay}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Hemen İzle
                </a>
              ) : (
                <button type="button" className={styles.btnPlay} disabled>
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Yakında
                </button>
              )}
              <button type="button" className={styles.btnSecondary}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
                Listeye Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.count > 0 && <span className={styles.tabCount}>{t.count}</span>}
            </button>
          ))}
        </div>

        <div className={styles.tabContent}>
          {tab === 'episodes' && <EpisodeList episodes={episodes} animeId={anime.id} />}
          {tab === 'related' && <RelatedGrid related={related} />}
          {tab === 'comments' && <CommentSection animeId={anime.id} currentUser={currentUser} />}
        </div>
      </div>
    </div>
  );
}
