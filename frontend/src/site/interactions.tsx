/**
 * Site-wide micro-interactions. Everything here is decorative and delegated
 * from `document`, so new routes and late-rendered content get it for free:
 *
 *   .site-btn, [data-magnetic]   pulled toward the pointer while hovered
 *   [data-spotlight]             radial glow follows the pointer (CSS reads --mx/--my)
 *   [data-cursor="view"]         cursor ring grows and reads "View"
 *   a, button                    cursor ring grows
 *
 * Pointer-only (pointer: fine) and off under prefers-reduced-motion. The native
 * cursor is never hidden, so nothing depends on the ring being visible.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { ScrollTrigger, gsap, scrollToY } from './motion';

const FINE_POINTER = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const MAGNET = '.site-btn, [data-magnetic]';
const MAGNET_STRENGTH = 0.28;
const MAGNET_MAX = 10; // px

const fine = () => typeof window !== 'undefined' && window.matchMedia(FINE_POINTER).matches;

/** Cursor ring + magnetic buttons + spotlight. Mounted once in SiteApp. */
export const MicroInteractions: React.FC = () => {
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(fine);

  useEffect(() => {
    const mq = window.matchMedia(FINE_POINTER);
    const on = () => setEnabled(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    const el = ring.current;
    if (!enabled || !el) return;

    const toX = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const toY = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
    let magnet: HTMLElement | null = null;

    const release = (m: HTMLElement) => gsap.to(m, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      el.classList.add('is-on');
      toX(e.clientX);
      toY(e.clientY);

      const target = e.target as Element | null;

      // Ring state.
      // Real controls win over a card's "View" state; a card's full-cover <a> does not.
      const control = target?.closest('button, [role="button"], input, select, textarea, label, summary');
      const view = !control && target?.closest('[data-cursor="view"]');
      const link = !view && (control || target?.closest('a'));
      el.classList.toggle('is-view', !!view);
      el.classList.toggle('is-link', !!link);

      // Magnetic pull, capped so large buttons don't travel far.
      const m = target?.closest<HTMLElement>(MAGNET) ?? null;
      if (magnet && magnet !== m) release(magnet);
      magnet = m;
      if (m && !(m as HTMLButtonElement).disabled) {
        const r = m.getBoundingClientRect();
        const dx = gsap.utils.clamp(-MAGNET_MAX, MAGNET_MAX, (e.clientX - (r.left + r.width / 2)) * MAGNET_STRENGTH);
        const dy = gsap.utils.clamp(-MAGNET_MAX, MAGNET_MAX, (e.clientY - (r.top + r.height / 2)) * MAGNET_STRENGTH);
        gsap.to(m, { x: dx, y: dy, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
      }

      // Spotlight position, relative to the hovered card.
      const s = target?.closest<HTMLElement>('[data-spotlight]') ?? null;
      if (s) {
        const r = s.getBoundingClientRect();
        s.style.setProperty('--mx', `${e.clientX - r.left}px`);
        s.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    };

    const onLeaveWindow = () => {
      el.classList.remove('is-on', 'is-link', 'is-view');
      if (magnet) release(magnet);
      magnet = null;
    };
    const onDown = () => el.classList.add('is-press');
    const onUp = () => el.classList.remove('is-press');

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerup', onUp);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      if (magnet) gsap.set(magnet, { x: 0, y: 0 });
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={ring} aria-hidden="true" className="site-cursor">
      <span className="site-cursor-label">View</span>
    </div>
  );
};

/** Red reading-progress line along the top edge. */
export const ScrollProgress: React.FC<{ routeKey: string }> = ({ routeKey }) => {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const st = ScrollTrigger.create({
      start: 0,
      end: () => ScrollTrigger.maxScroll(window),
      onUpdate: (self) => gsap.set(el, { scaleX: self.progress }),
    });
    return () => st.kill();
  }, [routeKey]);
  return <div ref={bar} aria-hidden="true" className="site-progress-bar" />;
};

/** Back-to-top button; its ring fills with reading progress. */
export const BackToTop: React.FC<{ routeKey: string }> = ({ routeKey }) => {
  const [shown, setShown] = useState(false);
  const circle = useRef<SVGCircleElement>(null);
  const R = 24;
  const C = 2 * Math.PI * R;

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: () => ScrollTrigger.maxScroll(window),
      onUpdate: (self) => {
        setShown(self.scroll() > window.innerHeight * 0.9);
        if (circle.current) circle.current.style.strokeDashoffset = String(C * (1 - self.progress));
      },
    });
    return () => st.kill();
  }, [routeKey, C]);

  const toTop = () => {
    scrollToY(0);
    // Move focus back to the start of the page for keyboard users.
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={shown ? 0 : -1}
      aria-hidden={shown ? undefined : true}
      className={`site-top-btn ${shown ? 'is-on' : ''}`}
      data-magnetic=""
    >
      <svg className="site-top-ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r={R} fill="none" stroke="rgb(255 255 255 / 0.15)" strokeWidth="2" />
        <circle
          ref={circle}
          cx="26"
          cy="26"
          r={R}
          fill="none"
          stroke="#de181b"
          strokeWidth="2"
          strokeDasharray={C}
          strokeDashoffset={C}
          strokeLinecap="round"
        />
      </svg>
      <ArrowUp className="relative h-5 w-5" aria-hidden="true" />
    </button>
  );
};
