'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './AnimeBanner.module.css';

const AUTO_PLAY_MS = 5000;

export default function AnimeBannerClient({ slides: initialSlides = [] }) {
  const [prevSlides, setPrevSlides] = useState(initialSlides);
  const [slides, setSlides] = useState(() => initialSlides.slice(0, 2));
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, moved: false, pointerId: null });
  const autoRef = useRef(null);

  // Synchronize state with props during render, avoiding useEffect setState cascades
  if (initialSlides !== prevSlides) {
    setPrevSlides(initialSlides);
    setSlides(initialSlides.slice(0, 2));
    setActiveIndex(0);
  }

  function startAuto(len) {
    clearInterval(autoRef.current);
    if (len < 1) return;
    autoRef.current = setInterval(() => {
      setActiveIndex((i) => (i + 1) % len);
    }, AUTO_PLAY_MS);
  }

  useEffect(() => {
    startAuto(slides.length);
    return () => clearInterval(autoRef.current);
  }, [slides.length]);

  function goTo(index) {
    setActiveIndex(index);
    setDragOffset(0);
    startAuto(slides.length);
  }

  function onPointerDown(e) {
    if (e.button !== 0) return;
    drag.current = { active: true, startX: e.clientX, moved: false, pointerId: e.pointerId };
    clearInterval(autoRef.current);
    setIsDragging(true);
  }

  function onPointerMove(e) {
    if (!drag.current.active) return;
    const delta = e.clientX - drag.current.startX;
    
    // Only register movement and capture pointer if the drag exceeds a small threshold
    if (Math.abs(delta) > 5) {
      if (!drag.current.moved) {
        drag.current.moved = true;
        if (drag.current.pointerId !== null) {
          containerRef.current?.setPointerCapture?.(drag.current.pointerId);
        }
      }
      setDragOffset(delta);
    }
  }

  function onPointerUp(e) {
    if (!drag.current.active) return;
    const delta = e.clientX - drag.current.startX;
    
    if (drag.current.moved && drag.current.pointerId !== null) {
      containerRef.current?.releasePointerCapture?.(drag.current.pointerId);
    }

    drag.current.active = false;
    setIsDragging(false);
    setDragOffset(0);

    if (drag.current.moved && Math.abs(delta) > 60) {
      const next = delta < 0
        ? (activeIndex + 1) % slides.length
        : (activeIndex - 1 + slides.length) % slides.length;
      goTo(next);
    } else {
      startAuto(slides.length);
    }
  }

  function onPointerCancel() {
    if (drag.current.active && drag.current.moved && drag.current.pointerId !== null) {
      containerRef.current?.releasePointerCapture?.(drag.current.pointerId);
    }
    drag.current.active = false;
    setIsDragging(false);
    setDragOffset(0);
    startAuto(slides.length);
  }

  if (slides.length === 0) return null;

  return (
    <section className={styles.bannerSection} aria-label="Öne çıkan animeler">
      <div className={styles.siteBackground} />
      <div className={styles.siteBackgroundOverlay} />

      <div
        ref={containerRef}
        className={`${styles.carouselContainer} ${isDragging ? styles.dragging : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onPointerLeave={onPointerUp}
      >
        <div className={styles.sliderTrack}>
          {slides.map((slide, i) => {
            const basePercent = (i - activeIndex) * 100;
            // Drag offset calculated in px directly using calc() in CSS!
            const transformValue = `translateX(calc(${basePercent}% + ${dragOffset}px))`;

            return (
              <div
                key={slide.id}
                className={styles.slide}
                style={{
                  transform: transformValue,
                  transition: isDragging ? 'none' : 'transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
                aria-hidden={i !== activeIndex}
              >
                <div
                  className={styles.slideBackdrop}
                  style={{ backgroundImage: `url(${slide.backdrop || slide.image})` }}
                />
                <div className={styles.slideGradient} />

                <div className={styles.slideContent}>
                  <div className={styles.contentLeft}>
                    <h2 className={styles.animeTitle}>{slide.title}</h2>
                    <p className={styles.animeDescription}>{slide.description}</p>
                    <Link
                      href={slide.watchUrl || '/'}
                      className={styles.btnWatch}
                      draggable="false"
                      onClick={(e) => {
                        if (drag.current.moved) {
                          e.preventDefault();
                        }
                      }}
                    >
                      <svg className={styles.playIcon} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      Hemen İzle
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {slides.length > 1 && (
          <div className={styles.dotsContainer} aria-hidden="true">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                className={`${styles.dot} ${i === activeIndex ? styles.dotActive : ''}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
