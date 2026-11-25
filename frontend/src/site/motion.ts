/**
 * Public-site motion: Lenis smooth scrolling + GSAP ScrollTrigger.
 *
 * Pages opt in with data attributes; nothing is hidden unless JS runs and the
 * visitor allows motion (prefers-reduced-motion is honoured everywhere):
 *   data-split          headline lines rise out of a mask ("hero" = on load)
 *   data-fade[="0.2"]   fade + rise when scrolled into view (value = delay, s)
 *   data-stagger        same, applied to each direct child in turn
 *   data-reveal         image frame uncovers bottom-up, photo settles from zoom
 *   data-parallax       drifts slower than the page while in view
 *   data-edge           angled section edge rises as it scrolls in
 * Large screens only:
 *   data-words="scrub"  statement lights up word by word while scrolling
 *   data-drift          photo drifts inside its frame
 * Pinned ("scroll-stop") sections build their own timelines with useDesktopMotion.
 */
import { useEffect, useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

const MOTION_OK = '(prefers-reduced-motion: no-preference)';
/** Pinned sections only run on large screens; small screens get the plain stacked layout. */
export const DESKTOP_MOTION = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';
/** Height of the sticky header; pinned sections stop just below it. */
export const HEADER_H = 72;

let lenis: Lenis | null = null;

/** When the intro preloader is playing, hero entrances wait for it (seconds). */
let introEndsAt = 0;
export const setIntroEnd = (ms: number) => {
  introEndsAt = performance.now() + ms;
};
export const introDelay = () => Math.max(0, (introEndsAt - performance.now()) / 1000);

/** Pause smooth scrolling (e.g. while the mobile drawer is open). */
let locked = false;
export const setScrollLocked = (on: boolean) => {
  locked = on;
  if (!lenis) return;
  if (on) lenis.stop();
  else lenis.start();
};

/** Scroll to a y position through Lenis when it is running, so the two never fight. */
export const scrollToY = (y: number) => {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};

export const useSmoothScroll = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const l = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis = l;
    // A lock requested before Lenis existed (the intro) still applies.
    if (locked) l.stop();
    l.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis = null;
    };
  }, []);
};

/** Wires every data-* animation on the current page. Re-runs when `key` (the route) changes. */
export const usePageMotion = (key: string) => {
  useLayoutEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const site = main.closest('.site') ?? document.body;
    // Where the router left the page (top, on a new route). ScrollTrigger.refresh() restores its
    // own cached position, which can still be the previous page's when the route render blocked
    // the scroll event; we put this value back after refreshing.
    const routeY = window.scrollY;
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const inHero = (el: Element) => !!el.closest('[data-hero]');
      const onEnter = (el: Element, start = 'top 88%') => ({ trigger: el, start, once: true });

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
              yPercent: 110,
              duration: 1.15,
              ease: 'expo.out',
              stagger: 0.09,
              delay: hero ? 0.15 + introDelay() : 0,
              scrollTrigger: hero ? undefined : onEnter(el),
            });
          },
        });
      });

      main.querySelectorAll<HTMLElement>('[data-fade]').forEach((el) => {
        gsap.from(el, {
          y: 32,
          autoAlpha: 0,
          duration: 1,
          ease: 'power3.out',
          delay: (Number(el.dataset.fade) || 0) + (inHero(el) ? introDelay() : 0),
          scrollTrigger: inHero(el) ? undefined : onEnter(el),
        });
      });

      main.querySelectorAll<HTMLElement>('[data-stagger]').forEach((el) => {
        gsap.from(el.children, {
          y: 40,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: onEnter(el),
        });
      });

      main.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        const img = el.querySelector('img');
        const tl = gsap.timeline({ scrollTrigger: onEnter(el, 'top 85%') });
        tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' });
        if (img) {
          // The hover zoom uses a CSS transition on transform; switch it off while GSAP drives it.
          img.style.transition = 'none';
          tl.from(img, { scale: 1.3, duration: 1.7, ease: 'expo.out', clearProps: 'transform', onComplete: () => { img.style.transition = ''; } }, 0.15);
        }
      });

      main.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 0 },
          { yPercent: 14, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true } }
        );
      });

      // Animate the <svg> box itself: CSS transform-origin on the outer element is reliable,
      // whereas a transformed <polygon> resolves its origin inconsistently.
      site.querySelectorAll<SVGSVGElement>('svg[data-edge]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleY: 0.15 },
          {
            scaleY: 1,
            transformOrigin: '50% 100%',
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 55%', scrub: 0.5 },
          }
        );
      });
    });

    // Homepage-style scroll scenes for inner pages (large screens only).
    mm.add(DESKTOP_MOTION, () => {
      // (Pinned hero scenes live in PageHero via useHeroScene: a pin wraps its section in a
      // spacer, so it must be reverted by the owning component before React removes it.)

      // Statement text lights up word by word as it crosses the screen.
      // (Plain [data-words] belongs to the homepage's own pinned timeline.)
      main.querySelectorAll<HTMLElement>('[data-words="scrub"]').forEach((p) => {
        const split = SplitText.create(p, { type: 'words' });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: 0.5 } }
        );
      });

      // Photos drift inside their frames.
      main.querySelectorAll<HTMLElement>('[data-drift]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }
        );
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
    lenis?.scrollTo(routeY, { immediate: true, force: true });
    ScrollTrigger.update();

    return () => {
      window.clearTimeout(timer);
      pending.forEach((i) => i.removeEventListener('load', refresh));
      mm.revert();
    };
  }, [key]);
};

/**
 * Inner-page hero scene (large screens): the hero pins while its photo window
 * ([data-hero-win]) opens from beside the headline to full bleed.
 */
export const useHeroScene = (ref: RefObject<HTMLElement | null>, enabled: boolean) => {
  useLayoutEffect(() => {
    const hero = ref.current;
    if (!hero || !enabled) return;
    const mm = gsap.matchMedia();
    mm.add(DESKTOP_MOTION, () => {
      const win = hero.querySelector<HTMLElement>('[data-hero-win]');
      const scrim = hero.querySelector<HTMLElement>('[data-scrim]');
      const copy = hero.querySelector<HTMLElement>('[data-hero-copy]');
      if (!win) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: hero, pin: true, start: 'top top', end: '+=70%', scrub: 0.8, invalidateOnRefresh: true },
      });
      // The window starts just right of the measured headline block, so long headlines never
      // run underneath the photo (a fixed 54% start overlapped them on About/Service pages).
      const startLeft = () => {
        const h = hero.getBoundingClientRect();
        const right = copy ? copy.getBoundingClientRect().right - h.left : h.width * 0.5;
        return Math.min(62, Math.max(50, ((right + 48) / h.width) * 100));
      };
      tl.fromTo(
        win,
        { clipPath: () => `inset(14% 5% 14% ${startLeft()}%)` },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 1, immediateRender: true },
        0
      );
      const imgs = win.querySelectorAll('img');
      if (imgs.length) tl.fromTo(imgs, { scale: 1.3 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0);
      if (scrim) tl.fromTo(scrim, { opacity: 0.35 }, { opacity: 1, duration: 0.6 }, 0.3);
      if (copy) tl.to(copy, { y: -40, ease: 'none', duration: 1 }, 0);
    });
    return () => mm.revert();
  }, [ref, enabled]);
};

/**
 * Large-screen, motion-allowed timelines for one section (pinning, horizontal
 * scroll). Everything created inside `build` is reverted on unmount or when
 * the media query stops matching.
 */
export const useDesktopMotion = (ref: RefObject<HTMLElement | null>, build: (el: HTMLElement) => void | (() => void)) => {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(DESKTOP_MOTION, () => build(el));
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
