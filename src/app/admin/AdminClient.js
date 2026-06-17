'use client';

import { useState, Fragment } from 'react';
import ProfileSidebar from '@/components/ProfileSidebar/ProfileSidebar';
import styles from './admin.module.css';

const TABS = [
  { id: 'users', label: 'Kullanıcılar' },
  { id: 'animes', label: 'Animeler' },
  { id: 'episodes', label: 'Bölümler' },
  { id: 'categories', label: 'Kategoriler' },
];

const ROLE_LABELS = { member: 'Üye', uploader: 'Uploader', admin: 'Admin' };
const STATUS_LABELS = { ongoing: 'Devam Ediyor', completed: 'Tamamlandı', upcoming: 'Yakında' };

function confirm(msg) {
  return window.confirm(msg);
}

function parseCategoryIds(value) {
  if (!value) return [];
  return String(value).split(',').map((id) => parseInt(id)).filter((id) => Number.isInteger(id));
}

/* ── Kullanıcılar ── */
function UsersTab({ initial }) {
  const [users, setUsers] = useState(initial);
  const [loading, setLoading] = useState(null);

  async function changeRole(userId, newRole) {
    if (!confirm(`Rolü "${ROLE_LABELS[newRole]}" olarak değiştir?`)) return;
    setLoading(userId + ':role');
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setUsers(u => u.map(x => x.id === userId ? { ...x, role: newRole } : x));
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  async function toggleActive(userId, current) {
    const next = current ? 0 : 1;
    const label = next ? 'aktif et' : 'pasif yap';
    if (!confirm(`Kullanıcıyı ${label}?`)) return;
    setLoading(userId + ':active');
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: next }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setUsers(u => u.map(x => x.id === userId ? { ...x, is_active: next } : x));
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  return (
    <div>
      {/* Üst Bar: Başlık */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, padding: '16px 20px', background: 'rgba(0,0,0,0.4)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: '#fff', margin: 0, letterSpacing: '-0.01em' }}>Kullanıcılar</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '3px 0 0' }}>Site kullanıcılarını yönet</p>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Kullanıcı</th>
              <th>E-posta</th>
              <th>Rol</th>
              <th>Durum</th>
              <th>İşlem</th>
            </tr>
          </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} className={!u.is_active ? styles.rowInactive : ''}>
              <td className={styles.tdUser}>
                <span className={styles.username}>{u.username}</span>
                <span className={styles.userId}>#{u.id}</span>
              </td>
              <td className={styles.tdMuted}>{u.email}</td>
              <td>
                <select
                  className={styles.roleSelect}
                  value={u.role}
                  disabled={loading === u.id + ':role'}
                  onChange={e => changeRole(u.id, e.target.value)}
                >
                  <option value="member">Üye</option>
                  <option value="uploader">Uploader</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td>
                <span className={`${styles.badge} ${u.is_active ? styles.badgeActive : styles.badgeInactive}`}>
                  {u.is_active ? 'Aktif' : 'Pasif'}
                </span>
              </td>
              <td>
                <button
                  className={`${styles.actionBtn} ${u.is_active ? styles.btnDanger : styles.btnNeutral}`}
                  onClick={() => toggleActive(u.id, u.is_active)}
                  disabled={!!loading}
                >
                  {u.is_active ? 'Pasif Yap' : 'Aktif Et'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

/* ── Animeler ── */
function AnimesTab({ initial, categories }) {
  const [animes, setAnimes] = useState(initial);
  const [loading, setLoading] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editCategories, setEditCategories] = useState([]);

  function openEdit(anime) {
    setEditing(anime);
    setEditForm({
      title: anime.title || '',
      imageUrl: anime.image_url || '',
      backdropUrl: anime.backdrop_url || '',
      score: anime.score || '8.5',
      description: anime.description || '',
      genres: anime.genres || '',
      status: anime.status || 'ongoing',
      bannerSortOrder: anime.banner_sort_order || 0,
    });
    setEditCategories(parseCategoryIds(anime.category_ids));
  }

  function closeEdit() {
    setEditing(null);
    setEditForm(null);
    setEditCategories([]);
  }

  function setEdit(key, value) {
    setEditForm((form) => ({ ...form, [key]: value }));
  }

  function toggleEditCategory(categoryId) {
    setEditCategories((selected) => (
      selected.includes(categoryId)
        ? selected.filter((id) => id !== categoryId)
        : [...selected, categoryId]
    ));
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editing || !editForm) return;
    setLoading(editing.id + ':edit');
    try {
      const payload = {
        ...editForm,
        categoryIds: editCategories,
        showInBanner: Number(editForm.bannerSortOrder) > 0,
      };
      const res = await fetch(`/api/admin/anime/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hata');
      setAnimes((items) => items.map((item) => (item.id === editing.id ? data.anime : item)));
      closeEdit();
    } catch (err) {
      alert('Hata: ' + err.message);
    } finally {
      setLoading(null);
    }
  }

  async function deleteAnime(id, title) {
    if (!confirm(`"${title}" silinsin mi? Bu işlem geri alınamaz!`)) return;
    setLoading(id);
    try {
      const res = await fetch(`/api/admin/anime/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).error);
      setAnimes(a => a.filter(x => x.id !== id));
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  return (
    <div>
      {/* Üst Bar: Başlık */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, padding: '16px 20px', background: 'rgba(0,0,0,0.4)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: '#fff', margin: 0, letterSpacing: '-0.01em' }}>Animeler</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '3px 0 0' }}>Anime içeriklerini yönet</p>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Anime</th>
              <th>Puan</th>
              <th>Durum</th>
              <th>Banner</th>
              <th>Kategori</th>
              <th>Bölüm</th>
              <th>İşlem</th>
            </tr>
          </thead>
        <tbody>
          {animes.map(a => (
            <tr key={a.id}>
              <td>
                <span className={styles.username}>{a.title}</span>
                <span className={styles.userId}>{a.id}</span>
              </td>
              <td className={styles.tdMuted}>{Number(a.score).toFixed(1)}</td>
              <td><span className={styles.badge}>{STATUS_LABELS[a.status] || a.status}</span></td>
              <td>
                <span className={`${styles.badge} ${Number(a.show_in_banner) ? styles.badgeActive : ''}`}>
                  {Number(a.show_in_banner) ? 'Acik' : 'Kapali'}
                </span>
              </td>
              <td className={styles.tdMuted}>{parseCategoryIds(a.category_ids).length}</td>
              <td className={styles.tdMuted}>{a.episode_count}</td>
              <td>
                <button
                  className={`${styles.actionBtn} ${styles.btnPrimary}`}
                  onClick={() => openEdit(a)}
                  disabled={!!loading}
                  style={{ marginRight: 6, padding: '5px 12px', fontSize: 11 }}
                >
                  Duzenle
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.btnDanger}`}
                  onClick={() => deleteAnime(a.id, a.title)}
                  disabled={loading === a.id}
                >
                  {loading === a.id ? '…' : 'Sil'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && editForm && (
        <div className={styles.modalOverlay} onClick={closeEdit}>
          <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ minWidth: 560, maxWidth: 720 }}>
            <h3 className={styles.modalTitle}>{editing.title} Duzenle</h3>
            <form onSubmit={saveEdit}>
              <div className={styles.row2}>
                <div className={styles.field}>
                  <label className={styles.label}>Baslik *</label>
                  <input className={styles.input} value={editForm.title} onChange={e => setEdit('title', e.target.value)} required />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Puan</label>
                  <input className={styles.input} type="number" step="0.1" min="0" max="10" value={editForm.score} onChange={e => setEdit('score', e.target.value)} />
                </div>
              </div>

              <div className={styles.row2}>
                <div className={styles.field}>
                  <label className={styles.label}>Poster URL *</label>
                  <input className={styles.input} value={editForm.imageUrl} onChange={e => setEdit('imageUrl', e.target.value)} required />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Backdrop URL</label>
                  <input className={styles.input} value={editForm.backdropUrl} onChange={e => setEdit('backdropUrl', e.target.value)} />
                </div>
              </div>

              <div className={styles.row2}>
                <div className={styles.field}>
                  <label className={styles.label}>Durum</label>
                  <select className={styles.input} value={editForm.status} onChange={e => setEdit('status', e.target.value)}>
                    <option value="ongoing">Devam Ediyor</option>
                    <option value="completed">Tamamlandi</option>
                    <option value="upcoming">Yakinda</option>
                  </select>
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Turler</label>
                  <input className={styles.input} value={editForm.genres} onChange={e => setEdit('genres', e.target.value)} placeholder="Aksiyon, Fantezi" />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Aciklama</label>
                <textarea className={styles.textarea} value={editForm.description} onChange={e => setEdit('description', e.target.value)} rows={3} />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Banner Sirasi (0 = gizle, 1+ = goster)</label>
                <input className={styles.input} type="number" min="0" value={editForm.bannerSortOrder} onChange={e => setEdit('bannerSortOrder', e.target.value)} />
              </div>

              {categories && categories.length > 0 && (
                <div className={styles.field}>
                  <label className={styles.label}>Kategoriler</label>
                  <div className={styles.categoryCheckboxes}>
                    {categories.map(cat => (
                      <label key={cat.id} className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          className={styles.checkbox}
                          checked={editCategories.includes(cat.id)}
                          onChange={() => toggleEditCategory(cat.id)}
                        />
                        <span>{cat.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="submit" className={`${styles.actionBtn} ${styles.btnPrimary}`} disabled={loading === editing.id + ':edit'} style={{ padding: '8px 20px' }}>
                  {loading === editing.id + ':edit' ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
                <button type="button" className={`${styles.actionBtn} ${styles.btnNeutral}`} onClick={closeEdit} style={{ padding: '8px 20px' }}>Iptal</button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

/* ── Bölümler ── */
function EpisodesTab({ initial }) {
  const [episodes, setEpisodes] = useState(initial);
  const [loading, setLoading] = useState(null);

  async function deleteEpisode(id) {
    if (!confirm('Bölüm silinsin mi?')) return;
    setLoading(id);
    try {
      const res = await fetch(`/api/admin/episode/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).error);
      setEpisodes(e => e.filter(x => x.id !== id));
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  return (
    <div>
      {/* Üst Bar: Başlık */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, padding: '16px 20px', background: 'rgba(0,0,0,0.4)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: '#fff', margin: 0, letterSpacing: '-0.01em' }}>Bölümler</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '3px 0 0' }}>Anime bölümlerini yönet</p>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Anime</th>
              <th>Bölüm</th>
              <th>Yükleyen</th>
              <th>İşlem</th>
            </tr>
          </thead>
        <tbody>
          {episodes.map(ep => (
            <tr key={ep.id}>
              <td className={styles.username}>{ep.anime_title}</td>
              <td className={styles.tdMuted}>{ep.episode_number}. Bölüm {ep.ep_title ? `— ${ep.ep_title}` : ''}</td>
              <td className={styles.tdMuted}>{ep.uploader || '—'}</td>
              <td>
                <button
                  className={`${styles.actionBtn} ${styles.btnDanger}`}
                  onClick={() => deleteEpisode(ep.id)}
                  disabled={loading === ep.id}
                >
                  {loading === ep.id ? '…' : 'Sil'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

/* ── Kategoriler ── */
function CategoriesTab({ initial, animes }) {
  const [categories, setCategories] = useState(initial);
  const [loading, setLoading] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCat, setNewCat] = useState({ name: '', sortOrder: '0' });
  const [expandedCat, setExpandedCat] = useState(null); // expand row to show animes
  const [assignModal, setAssignModal] = useState(null);
  const [assignAnimeId, setAssignAnimeId] = useState('');
  const [assignBadge, setAssignBadge] = useState('');

  async function refreshCategories() {
    try {
      const res = await fetch('/api/admin/categories');
      const data = await res.json();
      if (data.categories) setCategories(data.categories);
    } catch (err) { /* ignore */ }
  }

  async function addCategory(e) {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    setLoading('add');
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCat.name.trim(), sortOrder: parseInt(newCat.sortOrder) || 0 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hata');
      setNewCat({ name: '', sortOrder: '0' });
      setShowAddForm(false);
      await refreshCategories();
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  async function deleteCategory(id, name) {
    if (!confirm(`"${name}" kategorisi silinsin mi? Bu işlem geri alınamaz!`)) return;
    setLoading(id);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).error);
      setCategories(c => c.filter(x => x.id !== id));
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  async function assignAnime(e) {
    e.preventDefault();
    if (!assignAnimeId) return;
    setLoading('assign');
    try {
      const res = await fetch('/api/admin/categories/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animeId: assignAnimeId,
          categoryId: assignModal.categoryId,
          badge: assignBadge || null,
          sortOrder: 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hata');
      setAssignModal(null);
      setAssignAnimeId('');
      setAssignBadge('');
      await refreshCategories();
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  async function removeAnimeFromCategory(animeId, categoryId) {
    if (!confirm('Bu animeyi kategoriden kaldırmak istediğinize emin misiniz?')) return;
    setLoading('remove');
    try {
      const res = await fetch(`/api/admin/categories/assign?animeId=${animeId}&categoryId=${categoryId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await refreshCategories();
    } catch (err) { alert('Hata: ' + err.message); }
    finally { setLoading(null); }
  }

  return (
    <div>
      {/* Üst Bar: Başlık + Yeni Kategori Butonu */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, padding: '16px 20px', background: 'rgba(0,0,0,0.4)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: '#fff', margin: 0, letterSpacing: '-0.01em' }}>Kategoriler</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '3px 0 0' }}>Anime kategorilerini yönet</p>
        </div>
        {!showAddForm ? (
          <button
            className={`${styles.actionBtn} ${styles.btnPrimary}`}
            onClick={() => setShowAddForm(true)}
            style={{ padding: '8px 16px', fontSize: 12, fontWeight: 600 }}
          >
            + Yeni Kategori
          </button>
        ) : null}
      </div>

      {/* Yeni Kategori Formu */}
      {showAddForm && (
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12,
          padding: 20,
          marginBottom: 20,
        }}>
          <form onSubmit={addCategory} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Kategori Adı</label>
              <input
                className={styles.input}
                placeholder="En Son Çıkan Animeler"
                value={newCat.name}
                onChange={e => setNewCat({ ...newCat, name: e.target.value })}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div style={{ width: 100 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Sıra</label>
              <input
                className={styles.input}
                type="number"
                placeholder="0"
                value={newCat.sortOrder}
                onChange={e => setNewCat({ ...newCat, sortOrder: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <button type="submit" className={`${styles.actionBtn} ${styles.btnPrimary}`} disabled={loading === 'add'} style={{ padding: '10px 20px' }}>
              {loading === 'add' ? 'Ekleniyor…' : 'Ekle'}
            </button>
            <button type="button" className={`${styles.actionBtn} ${styles.btnNeutral}`} onClick={() => { setShowAddForm(false); setNewCat({ name: '', sortOrder: '0' }); }} style={{ padding: '10px 20px' }}>
              İptal
            </button>
          </form>
        </div>
      )}

      {/* Kategori Tablosu */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: 40 }}></th>
              <th>ID</th>
              <th>Kategori</th>
              <th>Slug</th>
              <th>Sıra</th>
              <th>Anime</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  Henüz kategori yok. Yukarıdan yeni kategori ekleyin.
                </td>
              </tr>
            ) : categories.map(cat => (
              <Fragment key={cat.id}>
                <tr style={{ cursor: 'pointer' }} onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}>
                  <td>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', transition: 'transform 0.2s', display: 'inline-block', transform: expandedCat === cat.id ? 'rotate(90deg)' : 'none' }}>▶</span>
                  </td>
                  <td className={styles.tdMuted}>#{cat.id}</td>
                  <td>
                    <span className={styles.username}>{cat.name}</span>
                  </td>
                  <td className={styles.tdMuted}>/{cat.slug}</td>
                  <td className={styles.tdMuted}>{cat.sort_order}</td>
                  <td>
                    <span className={`${styles.badge} ${(cat.animes && cat.animes.length > 0) ? styles.badgeActive : ''}`}>
                      {(cat.animes ? cat.animes.length : 0)} anime
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className={`${styles.actionBtn} ${styles.btnPrimary}`}
                        onClick={(e) => { e.stopPropagation(); setAssignModal({ categoryId: cat.id, categoryName: cat.name }); }}
                        style={{ padding: '5px 12px', fontSize: 11 }}
                      >
                         Anime Ekle
                      </button>
                      <button
                        className={`${styles.actionBtn} ${styles.btnDanger}`}
                        onClick={(e) => { e.stopPropagation(); deleteCategory(cat.id, cat.name); }}
                        disabled={loading === cat.id}
                        style={{ padding: '5px 12px', fontSize: 11 }}
                      >
                        {loading === cat.id ? '…' : 'Sil'}
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Expand: Kategori içindeki animeler */}
                {expandedCat === cat.id && (
                  <tr key={cat.id + '-expanded'}>
                    <td colSpan={7} style={{ padding: 0, background: 'rgba(255,255,255,0.01)' }}>
                      <div style={{ padding: '16px 24px' }}>
                        {cat.animes && cat.animes.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {cat.animes.map(a => (
                              <div key={a.anime_id} style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: 8, padding: '6px 12px',
                              }}>
                                <span style={{ fontSize: 13, color: '#fff', fontWeight: 500 }}>{a.title}</span>
                                {a.badge && <span className={styles.badge}>{a.badge}</span>}
                                <button
                                  className={`${styles.actionBtn} ${styles.btnDanger}`}
                                  onClick={() => removeAnimeFromCategory(a.anime_id, cat.id)}
                                  disabled={loading === 'remove'}
                                  style={{ padding: '3px 8px', fontSize: 10 }}
                                >
                                  Kaldır
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, fontStyle: 'italic' }}>
                            Bu kategoride henüz anime yok. "Anime Ekle" butonuna tıklayarak anime ekleyin.
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Anime Atama Modal */}
      {assignModal && (
        <div className={styles.modalOverlay} onClick={() => setAssignModal(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ minWidth: 420 }}>
            <h3 className={styles.modalTitle}>"{assignModal.categoryName}" Kategorisine Anime Ekle</h3>
            <form onSubmit={assignAnime}>
              <div className={styles.field}>
                <label className={styles.label}>Anime Seç</label>
                <select
                  className={styles.input}
                  value={assignAnimeId}
                  onChange={e => setAssignAnimeId(e.target.value)}
                  required
                >
                  <option value="">Anime seç…</option>
                  {animes.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Rozet (opsiyonel)</label>
                <input
                  className={styles.input}
                  placeholder="Yeni, Popüler, vb."
                  value={assignBadge}
                  onChange={e => setAssignBadge(e.target.value)}
                />
              </div>
              <div className={styles.modalActions}>
                <button type="submit" className={`${styles.actionBtn} ${styles.btnPrimary}`} disabled={loading === 'assign'} style={{ padding: '8px 20px' }}>
                  {loading === 'assign' ? 'Ekleniyor…' : 'Ekle'}
                </button>
                <button type="button" className={`${styles.actionBtn} ${styles.btnNeutral}`} onClick={() => setAssignModal(null)} style={{ padding: '8px 20px' }}>İptal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Ana Admin ── */
export default function AdminClient({ profile, users, animes, episodes, categories }) {
  const [tab, setTab] = useState('users');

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
              <h1 className={styles.title}>Admin Paneli</h1>
              <p className={styles.subtitle}>Site yönetimi</p>
            </div>

            <div className={styles.statsRow}>
              <div className={styles.stat}>
                <span className={styles.statValue}>{users.length}</span>
                <span className={styles.statLabel}>Kullanıcı</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statValue}>{animes.length}</span>
                <span className={styles.statLabel}>Anime</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statValue}>{episodes.length}</span>
                <span className={styles.statLabel}>Bölüm (son 100)</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statValue}>{users.filter(u => u.role === 'uploader').length}</span>
                <span className={styles.statLabel}>Uploader</span>
              </div>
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
              {tab === 'users' && <UsersTab initial={users} />}
              {tab === 'animes' && <AnimesTab initial={animes} categories={categories} />}
              {tab === 'episodes' && <EpisodesTab initial={episodes} />}
              {tab === 'categories' && <CategoriesTab initial={categories} animes={animes} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

