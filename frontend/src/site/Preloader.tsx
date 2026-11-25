import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap, setIntroEnd, setScrollLocked } from './motion';

const KEY = 'rf-intro-seen';
const DURATION_MS = 2100;

/** First visit in a session (and motion allowed): play the intro. Storage may be blocked — then play it. */
const shouldPlay = () => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !window.sessionStorage.getItem(KEY);
  } catch {
    return true;
  }
};

/**
 * Intro: the REDFORT wordmark rises letter by letter over black while a red
 * line fills, then the black curtain lifts off a red one, which lifts off the
 * page. Decorative only (aria-hidden); the page is already rendered underneath.
 */
export const Preloader: React.FC = () => {
  const [show, setShow] = useState(shouldPlay);
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!show || !root.current) return;
    try {
      window.sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: the intro simply plays again next time */
    }
    setIntroEnd(DURATION_MS - 500);
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    setScrollLocked(true);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          html.style.overflow = prevOverflow;
          setScrollLocked(false);
          setShow(false);
        },
      });
      tl.from('[data-pl-letter]', { yPercent: 115, duration: 0.75, ease: 'expo.out', stagger: 0.05 })
        .fromTo('[data-pl-bar]', { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0.1)
        .to('[data-pl-letter]', { yPercent: -115, duration: 0.45, ease: 'expo.in', stagger: 0.03 }, 1.05)
        .to('[data-pl-black]', { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 1.3)
        .to('[data-pl-red]', { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 1.42);
    }, root);

    return () => {
      ctx.revert();
      html.style.overflow = prevOverflow;
      setScrollLocked(false);
    };
  }, [show]);

  if (!show) return null;

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <div data-pl-red="" className="absolute inset-0 bg-site-red" />
      <div data-pl-black="" className="absolute inset-0 flex flex-col items-center justify-center bg-site-black">
        <p className="cine-display cine-xl flex overflow-hidden !text-white">
          {'REDFORT'.split('').map((c, i) => (
            <span key={i} data-pl-letter="" className="inline-block">
              {c}
            </span>
          ))}
        </p>
        <div className="mt-6 h-px w-[min(22rem,60vw)] overflow-hidden bg-white/15">
          <div data-pl-bar="" className="h-full w-full origin-left bg-site-red" />
        </div>
      </div>
    </div>
  );
};
