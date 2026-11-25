import React, { useLayoutEffect, useRef } from 'react';
import { gsap, setIntroEnd } from './motion';

const DURATION_MS = 1000;

/**
 * Route change: the new page appears under a black curtain lined with red,
 * which lifts away; the hero entrance waits for it (via setIntroEnd).
 * Skipped on the first render (the Preloader owns that) and under reduced motion.
 * Must render as a child of the component calling usePageMotion, so this
 * layout effect runs first and the hero delay is already set.
 */
export const PageTransition: React.FC<{ routeKey: string }> = ({ routeKey }) => {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setIntroEnd(DURATION_MS - 450);

    const ctx = gsap.context(() => {
      const [red, black] = el.children;
      gsap
        .timeline({ onComplete: () => gsap.set(el, { autoAlpha: 0 }) })
        .set(el, { autoAlpha: 1 })
        .set([red, black], { yPercent: 0 })
        .to(black, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 0.1)
        .to(red, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 0.22);
    }, el);
    return () => {
      ctx.revert();
      gsap.set(el, { autoAlpha: 0 });
    };
  }, [routeKey]);

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90]">
      <div className="absolute inset-0 bg-site-red" />
      <div className="absolute inset-0 bg-site-black" />
    </div>
  );
};
