'use client';

import { useState } from 'react';
import ProfileSidebar from '@/components/ProfileSidebar/ProfileSidebar';
import styles from './settings.module.css';

function Toggle({ label, description, checked, onChange, disabled }) {
  return (
    <label className={`${styles.toggleRow} ${disabled ? styles.toggleDisabled : ''}`}>
      <span className={styles.toggleText}>
        <span className={styles.toggleLabel}>{label}</span>
        {description && <span className={styles.toggleDesc}>{description}</span>}
      </span>
      <span className={styles.toggleTrack}>
        <input
          type="checkbox"
          className={styles.toggleInput}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <span className={styles.toggleThumb} />
      </span>
    </label>
  );
}

export default function SettingsClient({ initialProfile, initialSettings }) {
  const [profile] = useState(initialProfile);
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Password change state
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  function showToast(msg) {
    setMessage(msg);
    setTimeout(() => setMessage(''), 2000);
  }

  async function updateSetting(key, value) {
    const prev = settings[key];
    const next = { ...settings, [key]: value };
    setSettings(next);
    setSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailNotifications: next.emailNotifications,
          autoplayNext: next.autoplayNext,
          privateProfile: next.privateProfile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kaydedilemedi.');
      setSettings(data.settings);
      showToast('Ayarlar kaydedildi');
    } catch {
      setSettings((s) => ({ ...s, [key]: prev }));
      showToast('Kayıt başarısız');
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (!pwd.current || !pwd.next) {
      setPwdError('Tüm alanları doldur.');
      return;
    }
    if (pwd.next.length < 6) {
      setPwdError('Yeni şifre en az 6 karakter olmalı.');
      return;
    }
    if (pwd.next !== pwd.confirm) {
      setPwdError('Yeni şifreler eşleşmiyor.');
      return;
    }

    setPwdSaving(true);
    try {
      const res = await fetch('/api/settings/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: pwd.current,
          newPassword: pwd.next,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Şifre değiştirilemedi.');
      setPwdSuccess('Şifre güncellendi.');
      setPwd({ current: '', next: '', confirm: '' });
      showToast('Şifre güncellendi');
    } catch (err) {
      setPwdError(err.message || 'Şifre değiştirilemedi.');
    } finally {
      setPwdSaving(false);
    }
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
            <div className={styles.header}>
              <h1 className={styles.title}>Ayarlar</h1>
              <p className={styles.subtitle}>Hesap ve izleme tercihlerini yönet</p>
            </div>

            <div className={styles.panels}>
              <section className={styles.panel}>
                <h2 className={styles.panelTitle}>Hesap</h2>
                <div className={styles.fieldGroup}>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Kullanıcı adı</span>
                    <span className={styles.fieldValue}>{profile.username}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>E-posta</span>
                    <span className={styles.fieldValue}>{profile.email}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Rol</span>
                    <span className={styles.fieldValue}>
                      {profile.role === 'admin' ? 'Yönetici' : 'Üye'}
                    </span>
                  </div>
                </div>
              </section>

              <section className={styles.panel}>
                <h2 className={styles.panelTitle}>Şifre Değiştir</h2>
                <p className={styles.panelHint}>
                  Hesabını korumak için güçlü bir şifre kullan.
                </p>
                <form onSubmit={changePassword} className={styles.passwordForm}>
                  <label className={styles.formField}>
                    <span className={styles.formLabel}>Mevcut şifre</span>
                    <input
                      type="password"
                      className={styles.formInput}
                      value={pwd.current}
                      onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))}
                      autoComplete="current-password"
                      required
                    />
                  </label>
                  <label className={styles.formField}>
                    <span className={styles.formLabel}>Yeni şifre</span>
                    <input
                      type="password"
                      className={styles.formInput}
                      value={pwd.next}
                      onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))}
                      autoComplete="new-password"
                      minLength={6}
                      required
                    />
                  </label>
                  <label className={styles.formField}>
                    <span className={styles.formLabel}>Yeni şifre (tekrar)</span>
                    <input
                      type="password"
                      className={styles.formInput}
                      value={pwd.confirm}
                      onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))}
                      autoComplete="new-password"
                      minLength={6}
                      required
                    />
                  </label>

                  {pwdError && <div className={styles.formError}>{pwdError}</div>}
                  {pwdSuccess && <div className={styles.formSuccess}>{pwdSuccess}</div>}

                  <div className={styles.formActions}>
                    <button
                      type="submit"
                      className={styles.primaryBtn}
                      disabled={pwdSaving}
                    >
                      {pwdSaving ? 'Kaydediliyor…' : 'Şifreyi Güncelle'}
                    </button>
                  </div>
                </form>
              </section>

              <section className={styles.panel}>
                <h2 className={styles.panelTitle}>İzleme</h2>
                <div className={styles.toggleGroup}>
                  <Toggle
                    label="Sonraki bölümü otomatik oynat"
                    description="Bölüm bitince sıradaki bölüme geç"
                    checked={settings.autoplayNext}
                    onChange={(v) => updateSetting('autoplayNext', v)}
                    disabled={saving}
                  />
                </div>
              </section>

              <section className={styles.panel}>
                <h2 className={styles.panelTitle}>Bildirimler</h2>
                <div className={styles.toggleGroup}>
                  <Toggle
                    label="E-posta bildirimleri"
                    description="Yeni bölüm ve öneriler için e-posta al"
                    checked={settings.emailNotifications}
                    onChange={(v) => updateSetting('emailNotifications', v)}
                    disabled={saving}
                  />
                </div>
              </section>

              <section className={styles.panel}>
                <h2 className={styles.panelTitle}>Gizlilik</h2>
                <div className={styles.toggleGroup}>
                  <Toggle
                    label="Gizli profil"
                    description="İzleme geçmişin diğer kullanıcılara görünmez"
                    checked={settings.privateProfile}
                    onChange={(v) => updateSetting('privateProfile', v)}
                    disabled={saving}
                  />
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {message && <div className={styles.toast} role="status">{message}</div>}
    </div>
  );
}
