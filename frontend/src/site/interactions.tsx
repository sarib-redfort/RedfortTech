/**
 * Site-wide micro-interactions. Everything here is decorative and delegated
 * from `document`, so new routes and late-rendered content get it for free:
 *
 *   [data-spotlight]             radial glow follows the pointer (CSS reads --mx/--my)
 *
 * Pointer-only (pointer: fine) and off under prefers-reduced-motion.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { ScrollTrigger, gsap, scrollToY } from './motion';

const FINE_POINTER = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/** Card spotlight position. Mounted once in SiteApp. */
export const Spotlight: React.FC = () => {
  useEffect(() => {
    const mq = window.matchMedia(FINE_POINTER);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !mq.matches) return;
      const s = (e.target as Element | null)?.closest<HTMLElement>('[data-spotlight]');
      if (!s) return;
      const r = s.getBoundingClientRect();
      s.style.setProperty('--mx', `${e.clientX - r.left}px`);
      s.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
  return null;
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
