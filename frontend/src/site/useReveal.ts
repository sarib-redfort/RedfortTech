import { useEffect } from 'react';

/**
 * Site-wide scroll reveal. Instead of wrapping every section by hand, this
 * scans <main> for section content and grid items, tags them [data-reveal],
 * and adds `.is-revealed` once each one scrolls into view (once only).
 * It rescans when content changes (route change, product chunk loaded).
 *
 * Rules:
 * - direct children of `.site-container` animate as a unit;
 * - a `.grid` is not animated itself — its children stagger in;
 * - two-column grids slide in from the left and right;
 * - nothing inside a hero ([data-hero]) — heroes have their own entrance;
 * - `[data-divider]` lines draw in when they appear;
 * - images fade in once loaded instead of popping.
 */
export const useReveal = (deps: unknown[]) => {
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-revealed');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0 }
    );

    const seen = new WeakSet<Element>();

    const mark = (el: Element, delay: number, dir?: 'left' | 'right') => {
      if (seen.has(el)) return;
      seen.add(el);
      if (reduce) return;
      const h = el as HTMLElement;
      h.dataset.reveal = dir ?? '';
      h.style.setProperty('--reveal-delay', `${delay}ms`);
      io.observe(el);
    };

    const markGrid = (grid: Element) => {
      const kids = [...grid.children];
      const two = kids.length === 2;
      kids.forEach((k, i) => mark(k, two ? i * 120 : (i % 8) * 90, two ? (i === 0 ? 'left' : 'right') : undefined));
    };

    const fadeImages = (root: ParentNode) => {
      root.querySelectorAll<HTMLImageElement>('img:not([data-fade])').forEach((img) => {
        img.dataset.fade = '';
        if (img.closest('[data-hero]') || reduce) return;
        if (img.complete && img.naturalWidth > 0) return;
        img.classList.add('site-img-pending');
        const done = () => {
          img.classList.remove('site-img-pending');
          img.classList.add('site-img-ready');
        };
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    };

    const scan = () => {
      const inHero = (el: Element) => !!el.closest('[data-hero]');

      main.querySelectorAll('.site-container').forEach((c) => {
        if (inHero(c)) return;
        [...c.children].forEach((child, i) => {
          if (child.classList.contains('grid')) markGrid(child);
          else mark(child, Math.min(i, 4) * 70);
        });
      });
      // Grids nested deeper (product listings, card rows inside wrappers).
      main.querySelectorAll('.grid').forEach((g) => {
        if (!inHero(g)) markGrid(g);
      });
      document.querySelectorAll('[data-divider]').forEach((d) => {
        if (seen.has(d)) return;
        seen.add(d);
        if (reduce) d.classList.add('is-revealed');
        else io.observe(d);
      });
      fadeImages(main);
      const footer = document.querySelector('footer');
      if (footer) fadeImages(footer);
    };

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    };
    scan();
    const mo = new MutationObserver(schedule);
    mo.observe(main, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};
