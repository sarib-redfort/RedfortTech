import { useEffect, RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reveals elements marked with `data-reveal` once as they enter the viewport.
 *
 * Motion here is deliberately narrow. Earlier this hook animated every
 * heading, paragraph, button and grid child on the page, and split headings
 * into per-character elements — which read as noise, broke heading text for
 * assistive technology, and left content invisible whenever a trigger failed
 * to fire. Now nothing animates unless it opts in, and the animation only
 * ever moves opacity and transform so it stays on the compositor.
 *
 * Usage: add `data-reveal` to a container to fade it in, or `data-reveal-group`
 * to stagger its direct children.
 */
export const useGsapAnimations = (containerRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Respect the user's motion preference: show everything, animate nothing.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((target) => {
        gsap.fromTo(
          target,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
            // clearProps leaves no inline styles behind, so a failed or
            // reverted animation cannot leave content stuck at opacity 0.
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: target, start: 'top 92%', once: true },
          }
        );
      });

      el.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const children = Array.from(group.children) as HTMLElement[];
        if (children.length === 0) return;

        gsap.fromTo(
          children,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
          }
        );
      });
    }, el);

    return () => {
      ctx.revert();
    };
  }, [containerRef]);
};
