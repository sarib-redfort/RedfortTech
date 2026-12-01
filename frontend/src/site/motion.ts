/**
 * Public-site motion: short, play-once entrances driven by GSAP ScrollTrigger.
 *
 * Pages opt in with data attributes; nothing is hidden unless JS runs and the
 * visitor allows motion (prefers-reduced-motion is honoured everywhere):
 *   data-split          headline lines rise out of a mask ("hero" = on load)
 *   data-fade[="0.2"]   fade + small rise when scrolled into view (value = delay, s)
 *   data-stagger        same, applied to each direct child in turn
 *   data-reveal         image frame fades in
 * Scrolling is the browser's own: no smooth-scroll library, pinning or scrubbed scenes.
 */
import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export const scrollToY = (y: number) => {
  window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};

/** Wires every data-* animation on the current page. Re-runs when `key` (the route) changes. */
export const usePageMotion = (key: string) => {
  useLayoutEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    // Where the router left the page (top, on a new route). ScrollTrigger.refresh() restores its
    // own cached position, which can still be the previous page's when the route render blocked
    // the scroll event; we put this value back after refreshing.
    const routeY = window.scrollY;
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const inHero = (el: Element) => !!el.closest('[data-hero]');
      const onEnter = (el: Element, start = 'top 90%') => ({ trigger: el, start, once: true });

      // Headlines: each line rises out of its own mask.
      main.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
        const hero = inHero(el);
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) => {
            // Keep descenders (g, y, p) visible inside each line's mask.
            self.masks.forEach((m) => {
              (m as HTMLElement).style.paddingBottom = '0.12em';
              (m as HTMLElement).style.marginBottom = '-0.12em';
            });
            return gsap.from(self.lines, {
              yPercent: 100,
              duration: 0.7,
              ease: 'power3.out',
              stagger: 0.06,
              delay: hero ? 0.1 : 0,
              scrollTrigger: hero ? undefined : onEnter(el),
            });
          },
        });
      });

      // Delays are authored for a slower sequence; halve them so nothing waits long.
      main.querySelectorAll<HTMLElement>('[data-fade]').forEach((el) => {
        gsap.from(el, {
          y: 12,
          autoAlpha: 0,
          duration: 0.6,
          ease: 'power2.out',
          delay: (Number(el.dataset.fade) || 0) / 2,
          scrollTrigger: inHero(el) ? undefined : onEnter(el),
        });
      });

      main.querySelectorAll<HTMLElement>('[data-stagger]').forEach((el) => {
        gsap.from(el.children, {
          y: 12,
          autoAlpha: 0,
          duration: 0.5,
          ease: 'power2.out',
          stagger: 0.06,
          scrollTrigger: onEnter(el),
        });
      });

      main.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, { autoAlpha: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: onEnter(el, 'top 85%') });
      });
    });

    // Late images and webfonts change heights; recompute trigger positions once they settle.
    let timer = 0;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    };
    const pending = [...main.querySelectorAll('img')].filter((i) => !i.complete);
    pending.forEach((i) => i.addEventListener('load', refresh, { once: true }));
    document.fonts?.ready.then(refresh);
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    if (Math.abs(window.scrollY - routeY) > 1) window.scrollTo(0, routeY);
    ScrollTrigger.update();

    return () => {
      window.clearTimeout(timer);
      pending.forEach((i) => i.removeEventListener('load', refresh));
      mm.revert();
    };
  }, [key]);
};
