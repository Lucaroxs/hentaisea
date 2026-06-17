'use client';

import { useRef, useState, useEffect } from 'react';
import styles from './SlideCaptcha.module.css';

const THUMB_SIZE = 48;
const PADDING = 2;

function analyzeHuman(events) {
  if (events.length < 5) return false;
  const totalTime = events[events.length - 1].t - events[0].t;
  if (totalTime < 100) return false;
  const speeds = [];
  for (let i = 1; i < events.length; i++) {
    const dt = events[i].t - events[i - 1].t;
    const dx = events[i].x - events[i - 1].x;
    if (dt > 0) speeds.push(Math.abs(dx / dt));
  }
  if (speeds.length < 2) return false;
  return Math.max(...speeds) - Math.min(...speeds) > 0.1;
}

function generateToken(events) {
  const totalTime = events.length > 1 ? events[events.length - 1].t - events[0].t : 0;
  return btoa(`${analyzeHuman(events)}|${events.length}|${totalTime.toFixed(0)}|${Date.now()}`);
}

export default function SlideCaptcha({ onVerify, onReset }) {
  const [state, setState] = useState('idle');
  const [pos, setPos] = useState(0);
  const [trackWidth, setTrackWidth] = useState(320);

  const trackRef = useRef(null);
  const posRef = useRef(0);
  const drag = useRef({ active: false, startX: 0, startTime: 0, events: [] });

  useEffect(() => {
    function measure() {
      if (trackRef.current) setTrackWidth(trackRef.current.offsetWidth);
    }
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, []);

  const maxPos = trackWidth - THUMB_SIZE - PADDING * 2;

  function getClientX(e) {
    return e.touches ? e.touches[0].clientX : e.clientX;
  }

  function onStart(e) {
    if (state === 'verified') return;
    e.preventDefault();
    drag.current = {
      active: true,
      startX: getClientX(e),
      startTime: performance.now(),
      events: [{ x: 0, t: 0 }],
    };
    setState('dragging');
  }

  useEffect(() => {
    function onMove(e) {
      if (!drag.current.active) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const delta = clientX - drag.current.startX;
      const t = performance.now() - drag.current.startTime;
      drag.current.events.push({ x: delta, t });
      const next = Math.max(0, Math.min(maxPos, delta));
      posRef.current = next;
      setPos(next);
    }

    function onEnd() {
      if (!drag.current.active) return;
      drag.current.active = false;
      const { events } = drag.current;
      const currentPos = posRef.current;

      if (currentPos >= maxPos * 0.85) {
        if (!analyzeHuman(events)) {
          posRef.current = 0;
          setPos(0);
          setState('idle');
          return;
        }
        posRef.current = maxPos;
        setPos(maxPos);
        setState('verified');
        onVerify?.(generateToken(events));
      } else {
        posRef.current = 0;
        setPos(0);
        setState('idle');
      }
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
    };
  }, [maxPos, onVerify]);

  function reset() {
    posRef.current = 0;
    setPos(0);
    setState('idle');
    onReset?.();
  }

  const isVerified = state === 'verified';
  const fillPct = maxPos > 0 ? (pos / maxPos) * 100 : 0;

  return (
    <div className={styles.wrap}>
      <div
        ref={trackRef}
        className={`${styles.track} ${isVerified ? styles.trackDone : ''}`}
        style={{ '--fill': `${fillPct}%` }}
      >
        <span className={`${styles.label} ${isVerified ? styles.labelDone : ''}`}>
          {isVerified ? 'Doğrulandı' : 'Kaydırarak doğrula'}
        </span>

        {!isVerified && (
          <div
            className={styles.thumb}
            style={{ transform: `translateX(${pos}px)` }}
            onMouseDown={onStart}
            onTouchStart={onStart}
            role="slider"
            aria-valuenow={Math.round(fillPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Güvenlik doğrulaması"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="13 17 18 12 13 7" />
              <polyline points="6 17 11 12 6 7" />
            </svg>
          </div>
        )}
      </div>

      {isVerified && (
        <button type="button" className={styles.resetBtn} onClick={reset} aria-label="Sıfırla">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
      )}
    </div>
  );
}
