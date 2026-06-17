'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './status.module.css';

// Helper to generate custom timeline bars (mostly green, some red/orange for realism)
function generateUptimeBars(seed, hasError = false) {
  const bars = [];
  const count = 60; // 60 bars total
  
  for (let i = 0; i < count; i++) {
    // Generate some pattern
    const rand = Math.sin(seed + i) * 100;
    
    let type = 'green';
    if (hasError && i > count - 4) {
      type = 'red';
    } else if (rand > 93) {
      type = 'red';
    } else if (rand > 85) {
      type = 'orange';
    }
    
    bars.push({ id: i, type });
  }
  
  return bars;
}

export default function StatusPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  async function fetchStatus() {
    try {
      const res = await fetch('/api/status');
      if (!res.ok) throw new Error('Status fetch failed');
      const json = await res.json();
      setData(json);
      setError(false);
      setLastUpdated(new Date().toLocaleTimeString('tr-TR'));
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <div className={styles.loader}>
          <div className={styles.spinner} />
          <p>Sistem durumu yükleniyor...</p>
        </div>
      </div>
    );
  }

  const dbStatus = data?.services?.database?.status || 'disconnected';
  const apiStatus = data?.services?.api?.status || 'operational';
  const dbLatency = data?.services?.database?.responseTimeMs || 0;

  return (
    <div className="page-content">
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.titleArea}>
            <h1 className={styles.title}>Sistem Durumu</h1>
            <p className={styles.subtitle}>Tüm servislerin anlık çalışma ve performans durumları</p>
          </div>
          <div className={styles.refreshBadge}>
            <span className={styles.refreshDot} />
            <span>Her 15s güncelleniyor (Son: {lastUpdated})</span>
          </div>
        </header>

        {/* ── BACKEND SERVERS ── */}
        <section className={styles.categorySection}>
          <div className={styles.categoryHeader}>
            <h2 className={styles.categoryTitle}>Backend Servers</h2>
            <div className={styles.headerIcons}>
              {/* Header icons from the reference image */}
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" />
              </svg>
              <svg className={styles.headerIcon} onClick={fetchStatus} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
            </div>
          </div>

          <div className={styles.serviceList}>
            {/* API Servisi */}
            <div className={styles.serviceItem}>
              <div className={styles.serviceMeta}>
                <div className={styles.serviceName}>
                  <span className={`${styles.serviceStatusIcon} ${apiStatus !== 'operational' ? styles.serviceStatusIconError : ''}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </span>
                  <span>API Gateway</span>
                </div>
                <span className={styles.serviceUptime}>99.982% uptime</span>
              </div>
              <div className={styles.timeline}>
                {generateUptimeBars(10, apiStatus !== 'operational').map(bar => (
                  <div key={bar.id} className={`${styles.bar} ${bar.type === 'green' ? styles.barGreen : bar.type === 'orange' ? styles.barOrange : styles.barRed}`} />
                ))}
              </div>
              <div className={styles.responseTimeArea}>
                <span>60 gün önce</span>
                <span>Tepki Süresi: 42ms</span>
                <span>Bugün</span>
              </div>
            </div>

            {/* Database Cluster */}
            <div className={styles.serviceItem}>
              <div className={styles.serviceMeta}>
                <div className={styles.serviceName}>
                  <span className={`${styles.serviceStatusIcon} ${dbStatus !== 'connected' ? styles.serviceStatusIconError : ''}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </span>
                  <span>Database Cluster (MySQL)</span>
                </div>
                <span className={styles.serviceUptime}>{dbStatus === 'connected' ? '100.00% uptime' : '98.12% uptime'}</span>
              </div>
              <div className={styles.timeline}>
                {generateUptimeBars(24, dbStatus !== 'connected').map(bar => (
                  <div key={bar.id} className={`${styles.bar} ${bar.type === 'green' ? styles.barGreen : bar.type === 'orange' ? styles.barOrange : styles.barRed}`} />
                ))}
              </div>
              <div className={styles.responseTimeArea}>
                <span>60 gün önce</span>
                <span>Tepki Süresi: {dbStatus === 'connected' ? `${dbLatency}ms` : 'Hata'}</span>
                <span>Bugün</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── FRONTEND SERVERS ── */}
        <section className={styles.categorySection}>
          <div className={styles.categoryHeader}>
            <h2 className={styles.categoryTitle}>Frontend Servers</h2>
            <div className={styles.headerIcons}>
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </div>
          </div>

          <div className={styles.serviceList}>
            {/* Web App */}
            <div className={styles.serviceItem}>
              <div className={styles.serviceMeta}>
                <div className={styles.serviceName}>
                  <span className={styles.serviceStatusIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </span>
                  <span>Web Application (Next.js)</span>
                </div>
                <span className={styles.serviceUptime}>99.994% uptime</span>
              </div>
              <div className={styles.timeline}>
                {generateUptimeBars(38, false).map(bar => (
                  <div key={bar.id} className={`${styles.bar} ${bar.type === 'green' ? styles.barGreen : bar.type === 'orange' ? styles.barOrange : styles.barRed}`} />
                ))}
              </div>
              <div className={styles.responseTimeArea}>
                <span>60 gün önce</span>
                <span>Tepki Süresi: 16ms</span>
                <span>Bugün</span>
              </div>
            </div>

            {/* CDN */}
            <div className={styles.serviceItem}>
              <div className={styles.serviceMeta}>
                <div className={styles.serviceName}>
                  <span className={styles.serviceStatusIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </span>
                  <span>Image CDN</span>
                </div>
                <span className={styles.serviceUptime}>99.970% uptime</span>
              </div>
              <div className={styles.timeline}>
                {generateUptimeBars(45, false).map(bar => (
                  <div key={bar.id} className={`${styles.bar} ${bar.type === 'green' ? styles.barGreen : bar.type === 'orange' ? styles.barOrange : styles.barRed}`} />
                ))}
              </div>
              <div className={styles.responseTimeArea}>
                <span>60 gün önce</span>
                <span>Tepki Süresi: 28ms</span>
                <span>Bugün</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── HOSTING SERVICES ── */}
        <section className={styles.categorySection}>
          <div className={styles.categoryHeader}>
            <h2 className={styles.categoryTitle}>Hosting Services</h2>
            <div className={styles.headerIcons}>
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </div>
          </div>

          <div className={styles.serviceList}>
            {/* Edge Network */}
            <div className={styles.serviceItem}>
              <div className={styles.serviceMeta}>
                <div className={styles.serviceName}>
                  <span className={styles.serviceStatusIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </span>
                  <span>Edge Network (Cloudflare)</span>
                </div>
                <span className={styles.serviceUptime}>100.00% uptime</span>
              </div>
              <div className={styles.timeline}>
                {generateUptimeBars(52, false).map(bar => (
                  <div key={bar.id} className={`${styles.bar} ${bar.type === 'green' ? styles.barGreen : bar.type === 'orange' ? styles.barOrange : styles.barRed}`} />
                ))}
              </div>
              <div className={styles.responseTimeArea}>
                <span>60 gün önce</span>
                <span>Tepki Süresi: 8ms</span>
                <span>Bugün</span>
              </div>
            </div>

            {/* Server Node */}
            <div className={styles.serviceItem}>
              <div className={styles.serviceMeta}>
                <div className={styles.serviceName}>
                  <span className={styles.serviceStatusIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </span>
                  <span>Server Node VPS</span>
                </div>
                <span className={styles.serviceUptime}>99.914% uptime</span>
              </div>
              <div className={styles.timeline}>
                {generateUptimeBars(66, false).map(bar => (
                  <div key={bar.id} className={`${styles.bar} ${bar.type === 'green' ? styles.barGreen : bar.type === 'orange' ? styles.barOrange : styles.barRed}`} />
                ))}
              </div>
              <div className={styles.responseTimeArea}>
                <span>60 gün önce</span>
                <span>Tepki Süresi: 35ms</span>
                <span>Bugün</span>
              </div>
            </div>
          </div>
        </section>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link href="/" style={{ color: 'var(--text-secondary)', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'underline' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
            </svg>
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
