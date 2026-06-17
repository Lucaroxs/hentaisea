'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import styles from './page.module.css';

const DRAG_THRESHOLD_PX = 8;   // pixels before drag locks in
const DRAG_THRESHOLD_MS = 250;  // ms hold before drag locks in

function useDragRail() {
  const railRef = useRef(null);
  const state = useRef({
    active: false,
    dragging: false,       // drag is confirmed (threshold passed)
    pointerId: null,
    startX: 0,
    scrollLeft: 0,
    holdTimer: null,
  });
  const [isDragging, setIsDragging] = useState(false);

  function activateDrag() {
    if (state.current.dragging) return;
    state.current.dragging = true;
    const rail = railRef.current;
    if (rail && state.current.pointerId !== null) {
      rail.setPointerCapture?.(state.current.pointerId);
    }
    setIsDragging(true);
  }

  function onPointerDown(e) {
    if (e.button !== 0) return;
    const rail = railRef.current;
    if (!rail) return;

    clearTimeout(state.current.holdTimer);
    state.current = {
      active: true,
      dragging: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      scrollLeft: rail.scrollLeft,
      holdTimer: setTimeout(activateDrag, DRAG_THRESHOLD_MS),
    };
  }

  function onPointerMove(e) {
    const rail = railRef.current;
    if (!rail || !state.current.active) return;
    const delta = e.clientX - state.current.startX;

    // Lock in drag if moved enough pixels
    if (!state.current.dragging && Math.abs(delta) > DRAG_THRESHOLD_PX) {
      clearTimeout(state.current.holdTimer);
      activateDrag();
    }

    if (state.current.dragging) {
      rail.scrollLeft = state.current.scrollLeft - delta;
    }
  }

  function stop(e) {
    clearTimeout(state.current.holdTimer);
    const rail = railRef.current;
    if (rail && state.current.pointerId !== null && state.current.dragging) {
      rail.releasePointerCapture?.(state.current.pointerId);
    }
    const wasDragging = state.current.dragging;
    state.current.active = false;
    state.current.dragging = false;
    state.current.pointerId = null;
    setIsDragging(false);
    return wasDragging;
  }

  function onClick(e) {
    // If a drag was in progress, swallow the click
    if (isDragging || state.current.dragging) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  return {
    railRef,
    isDragging,
    railProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: stop,
      onPointerCancel: stop,
      onPointerLeave: stop,
    },
    onClick,
  };
}

function ContinueRail({ items }) {
  const { railRef, isDragging, railProps, onClick } = useDragRail();

  if (!items.length) {
    return <p className={styles.emptyRail}>Henüz izleme geçmişiniz yok.</p>;
  }

  return (
    <div ref={railRef} className={`${styles.rail} ${isDragging ? styles.railDragging : ''}`} {...railProps}>
      {items.map((anime) => {
        const epNum = anime.episode ? (anime.episode.match(/\d+/)?.[0] || 1) : 1;
        return (
          <a
            key={anime.id}
            href={`/watch/${anime.id}?play=1&episode=${epNum}`}
            className={styles.card}
            draggable="false"
            onClick={onClick}
          >
            <Image src={anime.image} alt="" fill draggable={false} sizes="190px" className={styles.cardImage} />
            <div className={styles.cardShade} />
            <div className={styles.cardInfo}>
              <span className={styles.cardName}>{anime.title}</span>
              <span className={styles.cardMeta}>{anime.episode}</span>
              <span className={styles.cardMeta}>★ {anime.score}</span>
            </div>
          </a>
        );
      })}
    </div>
  );
}

function ReleaseRail({ items }) {
  const { railRef, isDragging, railProps, onClick } = useDragRail();

  if (!items.length) {
    return <p className={styles.emptyRail}>Yeni çıkan anime bulunamadı.</p>;
  }

  return (
    <div ref={railRef} className={`${styles.rail} ${isDragging ? styles.railDragging : ''}`} {...railProps}>
      {items.map((anime) => (
        <a
          key={anime.id}
          href={`/watch/${anime.id}`}
          className={styles.card}
          draggable="false"
          onClick={onClick}
        >
          <Image src={anime.image} alt="" fill draggable={false} sizes="190px" className={styles.cardImage} />
          {anime.badge && <span className={styles.cardBadge}>{anime.badge}</span>}
          <div className={styles.cardShade} />
          <div className={styles.cardInfo}>
            <span className={styles.cardName}>{anime.title}</span>
            <span className={styles.cardMeta}>★ {anime.score}</span>
          </div>
        </a>
      ))}
    </div>
  );
}

export default function HomeRailsClient({ watchItems, categories }) {
  const cats = categories || [];
  return (
    <main className={styles.homeSections}>
      {watchItems && watchItems.length > 0 && (
        <section className={styles.sectionBlock}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>En Son İzlediğiniz Animeler</h2>
          </div>
          <ContinueRail items={watchItems} />
        </section>
      )}

      {cats.map((cat) => (
        <section key={cat.id} className={styles.sectionBlock}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>{cat.name}</h2>
          </div>
          <ReleaseRail items={cat.items} />
        </section>
      ))}
    </main>
  );
}
