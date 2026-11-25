import React, { useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { COMPANY, formatDate, media } from '../config';
import { HOME, PARTNERS } from '../content';
import { LISTED_POSTS, POST_CATEGORIES } from '../data';
import { Logo } from '../Header';
import { HEADER_H, SplitText, gsap, useDesktopMotion } from '../motion';
import { useSeo } from '../seo';
import { Arrow, Edge, ExtLinkProps, SectionHeader } from '../ui';

// ── Branded cover for posts without an image ───────────────────────────────
/** Small stable hash so each post gets its own variation, the same on every render. */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const PostPlaceholder: React.FC<{ title: string; category: string }> = ({ title, category }) => {
  const h = hash(title);
  const angle = [-14, -8, 8, 14][(h >>> 3) % 4];
  const bar = 18 + ((h >>> 6) % 7) * 9; // red bar position, 18–72% from left
  // First significant word of the title, set huge and outlined.
  const word = title.split(/\s+/).find((w) => w.replace(/[^a-z]/gi, '').length > 3)?.replace(/[^a-z0-9]/gi, '') ?? 'RedFort';
  return (
    <div className="site-grid-bg relative flex h-full flex-col justify-between overflow-hidden bg-site-black p-5 transition-transform duration-[1.1s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]">
      <span
        aria-hidden="true"
        className="absolute -inset-y-10 w-14 bg-site-red/90 transition-transform duration-700 group-hover:translate-x-6"
        style={{ left: `${bar}%`, transform: `rotate(${angle}deg)` }}
      />
      <span aria-hidden="true" className="site-outline-text absolute -bottom-3 left-4 text-[5.5rem] !leading-none">
        {word}
      </span>
      <div className="relative flex items-start justify-between gap-4">
        <span className="cine-label text-white/70">{category}</span>
        <Logo variant="light" className="h-6 w-auto opacity-90" />
      </div>
    </div>
  );
};

// ── Shared post card (also used by the blog pages) ─────────────────────────
export const PostCard: React.FC<{ post: (typeof LISTED_POSTS)[number]; headingLevel?: 'h2' | 'h3' }> = ({
  post,
  headingLevel: H = 'h3',
}) => {
  const href = `/${post.slug}/`;
  const cat = post.categories[0];
  return (
    <article data-cursor="view" className="group relative flex h-full flex-col">
      <div className="site-media site-media-zoom aspect-[16/10]">
        {post.image ? (
          <img src={media(post.image)} alt="" loading="lazy" decoding="async" />
        ) : (
          <PostPlaceholder title={post.title} category={cat ? POST_CATEGORIES[cat] ?? cat : 'News'} />
        )}
      </div>
      <div className="flex flex-1 flex-col pt-6">
        {/* Defect 13: real date + category instead of an empty "By" and "0 0". */}
        <p className="text-sm text-s-muted">
          {cat && <span className="font-semibold text-site-red">{POST_CATEGORIES[cat] ?? cat}</span>}
          {cat && <span aria-hidden="true"> · </span>}
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </p>
        <H className="mt-3 font-display text-xl font-bold leading-snug text-s-strong">
          <a href={href} className="after:absolute after:inset-0 after:content-[''] group-hover:text-site-red">
            {post.title}
          </a>
        </H>
        {post.excerpt && <p className="mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-s-muted">{post.excerpt}</p>}
        <span aria-hidden="true" className="site-link mt-auto self-start pt-6 text-sm">
          Read more <Arrow />
        </span>
      </div>
    </article>
  );
};

/** Keeps hyphenated words ("E-Com") on one line; the browser otherwise breaks after the hyphen. */
const NoBreakHyphens: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(' ').map((w, i) => (
      <React.Fragment key={i}>
        {i > 0 && ' '}
        {w.includes('-') ? <span className="whitespace-nowrap">{w}</span> : w}
      </React.Fragment>
    ))}
  </>
);

/**
 * Filler cells after the partner logos so the last row is full at 6 columns (lg).
 * At least one cell (the "All partners" link) is always rendered.
 */
const partnerFill = (n: number) => {
  const rem = (n + 1) % 6;
  return 1 + (rem ? 6 - rem : 0);
};

/** Partner names whose logo is a solid circle rather than a wordmark (matches PARTNERS[].name). */
const ROUND_MARKS = new Set(['Dell', 'HP']);

const CREDENTIALS = [
  { label: 'GSA MAS', value: COMPANY.gsaMas },
  { label: 'Quality', value: 'ISO 9001:2015' },
  { label: 'Maturity', value: 'CMMI Level 1' },
  { label: 'Headquarters', value: 'Falls Church, VA' },
];

// ── Chapter 1: hero. A photo window opens to full screen as the headline parts. ──
const HeroZoom: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [l1, l2] = HOME.heroLines;

  useDesktopMotion(ref, (el) => {
    const win = el.querySelector<HTMLElement>('[data-win]');
    const img = el.querySelector<HTMLElement>('[data-win] img');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, pin: true, start: 'top top', end: '+=120%', scrub: 0.8 },
    });
    tl.fromTo(win, { clipPath: 'inset(24% 31% 24% 31%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo(img, { scale: 1.4 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo(el.querySelector('[data-scrim]'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.4)
      .to('[data-l1]', { xPercent: -45, autoAlpha: 0, ease: 'power2.in', duration: 0.55 }, 0)
      .to('[data-l2]', { xPercent: 45, autoAlpha: 0, ease: 'power2.in', duration: 0.55 }, 0)
      .to('[data-before]', { autoAlpha: 0, y: -24, duration: 0.3 }, 0)
      .fromTo('[data-after]', { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.75);
    // The hero is the first thing on screen; animate the headline in after the intro.
  });

  return (
    <section
      ref={ref}
      data-hero=""
      data-hero-overlay=""
      className="relative isolate -mt-[4.5rem] flex h-[100svh] min-h-[38rem] flex-col overflow-hidden bg-site-black text-white"
      aria-labelledby="hero-title"
    >
      {/* Photo window. Full-bleed by default; on large screens it starts small and opens up. */}
      <div data-win="" className="cine-duo cine-duo-soft absolute inset-0 -z-10">
        <img src={media(HOME.heroSlides[0])} alt="" fetchPriority="high" decoding="async" />
      </div>
      {/* Darkening for the text that appears over the opened photo. */}
      <div data-scrim="" aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(19,18,13,.9),rgba(19,18,13,.35)_60%,rgba(19,18,13,.55))]" />

      <div className="site-container relative flex flex-1 flex-col items-center justify-center pt-20 text-center">
        <p data-before="" data-fade="0.2" className="cine-label mb-8 text-white/70">
          RedFort Technologies · Falls Church, Virginia
        </p>
        <h1 id="hero-title" className="w-full">
          <span data-l1="" data-split="" className="cine-display cine-xl block !text-white">
            {l1}
          </span>
          <span data-l2="" data-fade="0.6" className="cine-serif mt-2 block text-[clamp(2.5rem,1rem+5.5vw,7rem)] leading-none text-site-red [text-shadow:0_2px_30px_rgba(0,0,0,.35)]">
            {l2}
          </span>
        </h1>
        <div data-before="" data-fade="0.8" className="mt-12 flex flex-wrap justify-center gap-3">
          <a href="/about-us/" className="site-btn site-btn-primary">
            Who we are <Arrow />
          </a>
          <a href="/contact/" className="site-btn site-btn-outline !border-white !text-white hover:!text-site-black">
            Contact us
          </a>
        </div>
      </div>

      {/* Bottom padding clears the next section's angled edge, which overlaps this hero. */}
      <div className="site-container relative pb-16 sm:pb-20 lg:pb-24">
        <div data-after="" className="flex flex-wrap items-end justify-between gap-8 border-t border-white/20 pt-7">
          <dl className="grid flex-1 grid-cols-2 gap-x-10 gap-y-5 md:grid-cols-4">
            {CREDENTIALS.map((c) => (
              <div key={c.label}>
                <dt className="cine-label text-white/55">{c.label}</dt>
                <dd className="mt-1.5 font-condensed text-xl font-semibold uppercase tracking-wide text-white md:text-2xl">{c.value}</dd>
              </div>
            ))}
          </dl>
          <p aria-hidden="true" className="hidden items-center gap-2 text-sm text-white/60 lg:flex">
            Scroll <ArrowDown className="h-4 w-4" />
          </p>
        </div>
      </div>
    </section>
  );
};

// ── Chapter 2: who we are. The statement lights up word by word. ──────────
const WhoWeAre: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useDesktopMotion(ref, (el) => {
    const p = el.querySelector<HTMLElement>('[data-words]');
    if (!p) return;
    const split = SplitText.create(p, { type: 'words' });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, pin: true, start: 'top top', end: '+=90%', scrub: 0.5 } }
    );
    return () => split.revert();
  });

  return (
    <section ref={ref} className="site-light relative flex min-h-[100svh] items-center py-28" aria-labelledby="who-we-are">
      <Edge color="white" />
      <div className="site-container grid gap-10 pt-10 lg:grid-cols-[1fr_3fr] lg:gap-16">
        <div>
          <p className="cine-label text-site-red">About RedFort Tech</p>
          <h2 id="who-we-are" className="cine-display cine-md mt-4">
            Who We Are
          </h2>
        </div>
        <div>
          <p data-words="" className="font-serif text-[clamp(1.75rem,1.1rem+2.4vw,3.5rem)] leading-[1.15] tracking-[-0.01em] text-s-strong">
            {HOME.whoWeAre}
          </p>
          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href="/about-us/" className="site-btn site-btn-dark">
              Learn more
              <span className="sr-only"> about RedFort Tech</span>
              <Arrow />
            </a>
            <a href={media(COMPANY.capabilityStatement)} target="_blank" rel="noopener noreferrer" className="site-link">
              Capability Statement
              <span className="sr-only"> (PDF, opens in a new tab)</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

// ── Chapter 3: what we offer. A horizontal run of large panels. ───────────
const Offerings: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useDesktopMotion(ref, (el) => {
    const track = el.querySelector<HTMLElement>('[data-track]');
    const bar = el.querySelector<HTMLElement>('[data-progress]');
    if (!track) return;
    const panels = gsap.utils.toArray<HTMLElement>(track.children);
    gsap.set(track, { display: 'flex', width: 'max-content', gap: '2.5rem' });
    gsap.set(panels, { width: 'min(68vw, 62rem)', flexShrink: 0 });
    const dist = () => Math.max(0, track.scrollWidth - (el.clientWidth - track.offsetLeft * 2));
    const move = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: { trigger: el, pin: true, start: 'top top', end: () => `+=${dist()}`, scrub: 0.8, invalidateOnRefresh: true },
    });
    if (bar) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${dist()}`, scrub: 0.8, invalidateOnRefresh: true } });
    // Each photo drifts inside its frame as its panel travels across the screen.
    panels.forEach((panel) => {
      const img = panel.querySelector('img');
      if (!img) return;
      gsap.fromTo(
        img,
        { xPercent: -8, scale: 1.2 },
        { xPercent: 8, scale: 1.2, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } }
      );
    });
  });

  return (
    <section ref={ref} className="site-dark relative flex min-h-[100svh] flex-col justify-center overflow-x-clip py-24 lg:py-16" aria-labelledby="offerings">
      <Edge color="dark" flip />
      <div className="site-container pt-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="cine-label text-white/60">RedFort Tech</p>
            <h2 id="offerings" className="cine-display cine-lg mt-3">
              What We <span className="cine-serif text-site-red">Offer</span>
            </h2>
          </div>
          <div aria-hidden="true" className="hidden h-px w-56 overflow-hidden bg-white/20 lg:block">
            <div data-progress="" className="h-full w-full origin-left bg-site-red" />
          </div>
        </div>
        <ul data-track="" className="mt-12 grid gap-12 lg:mt-14">
          {HOME.cards.map((c, i) => (
            <li key={c.title} data-cursor="view" className="group relative grid gap-8 md:grid-cols-[1.15fr_1fr] md:items-end">
              <div className="cine-duo aspect-[4/3] md:aspect-[5/4]">
                <img src={media(c.image)} alt="" loading="lazy" />
              </div>
              <div className="flex flex-col pb-2">
                <span aria-hidden="true" className="font-condensed text-lg font-semibold text-site-red">
                  {String(i + 1).padStart(2, '0')} / {String(HOME.cards.length).padStart(2, '0')}
                </span>
                <h3 className="cine-display mt-4 text-[clamp(2rem,1.3rem+2.2vw,3.25rem)] !leading-[0.95]">
                  <NoBreakHyphens text={c.title} />
                </h3>
                <p className="mt-5 max-w-md leading-relaxed text-s-muted">{c.text}</p>
                <a href={c.href} {...ExtLinkProps(c.href)} className="site-link mt-8 self-start after:absolute after:inset-0 after:content-['']">
                  {c.cta}
                  <span className="sr-only">: {c.title}</span>
                  {c.href.startsWith('/') ? <Arrow /> : <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

// ── Chapter 4: capabilities. Full-screen panels stack over each other. ────
const CAPABILITY_LOOK = [
  { scope: 'site-dark', edge: 'dark' as const, image: '2024/08/blocks-image-05.jpg' },
  { scope: 'site-light', edge: 'white' as const, image: '2024/07/blocks-image-322.jpg' },
  { scope: 'site-dark !bg-site-red [&_.site-link_svg]:!text-white', edge: 'red' as const, image: '2024/06/shot-handsome-businessman-explaining-project-his-colleagues-coworking-place-1024x683.jpg' },
];

const Capabilities: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useDesktopMotion(ref, (el) => {
    const panels = gsap.utils.toArray<HTMLElement>('[data-panel]', el);
    // As the next panel slides over, the one beneath recedes.
    panels.slice(0, -1).forEach((panel, i) => {
      gsap.to(panel.querySelector('[data-panel-inner]'), {
        scale: 0.9,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: `top ${HEADER_H}px`, scrub: true },
      });
    });
  });

  return (
    <>
      <section className="site-light relative py-24 lg:py-32" aria-labelledby="what-we-do">
        <Edge color="white" />
        <div className="site-container grid gap-10 lg:grid-cols-2 lg:gap-24">
          <div>
            <p data-fade="" className="cine-label text-site-red">
              What we do
            </p>
            <h2 id="what-we-do" data-split="" className="cine-display cine-lg mt-4">
              Our Capabilities
            </h2>
          </div>
          <p data-fade="0.15" className="site-lead self-end">
            {HOME.whatWeDo}
          </p>
        </div>
      </section>
      <div ref={ref}>
        {HOME.capabilities.map((c, i) => {
          const look = CAPABILITY_LOOK[i % CAPABILITY_LOOK.length];
          return (
            <section
              key={c.title}
              data-panel=""
              className={`${look.scope} relative lg:sticky lg:top-0 lg:h-[100svh]`}
              aria-labelledby={`cap-${i}`}
            >
              <Edge color={look.edge} flip={i % 2 === 1} />
              <div data-panel-inner="" className="site-container grid h-full items-center gap-10 py-24 lg:grid-cols-2 lg:gap-20 lg:pb-12 lg:pt-28">
                <div className="group relative">
                  <p aria-hidden="true" className="font-condensed text-lg font-semibold opacity-70">
                    {String(i + 1).padStart(2, '0')} / {String(HOME.capabilities.length).padStart(2, '0')}
                  </p>
                  <h3 id={`cap-${i}`} className="cine-display cine-lg mt-4">
                    <a href={c.href} className="after:absolute after:inset-0 after:content-['']">
                      {c.title.split(' ')[0]}
                      <span className="cine-serif block">{c.title.split(' ').slice(1).join(' ')}</span>
                    </a>
                  </h3>
                  <p className="site-lead mt-8 max-w-lg">{c.text}</p>
                  <span aria-hidden="true" className="site-link mt-8">
                    Explore <Arrow />
                  </span>
                </div>
                <div className="cine-duo aspect-[4/3] lg:aspect-[4/5] lg:max-h-[70vh] lg:w-full">
                  <img src={media(look.image)} alt="" loading="lazy" />
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
};

// ── Chapter 5: approach. A red circle grows to fill the screen. ───────────
const Approach: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useDesktopMotion(ref, (el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, pin: true, start: 'top top', end: '+=120%', scrub: 0.7 } });
    // The circle grows out of the pulsing marker under the title.
    tl.fromTo('[data-circle]', { clipPath: 'circle(0% at 50% 68%)' }, { clipPath: 'circle(120% at 50% 68%)', ease: 'power2.inOut', duration: 1 })
      .to('[data-approach-intro]', { autoAlpha: 0, scale: 0.92, duration: 0.35 }, 0.1)
      .from('[data-approach-title]', { yPercent: 60, autoAlpha: 0, duration: 0.4 }, 0.6)
      .from('[data-approach-step]', { y: 60, autoAlpha: 0, stagger: 0.18, duration: 0.45 }, 0.8)
      .to({}, { duration: 0.3 });
  });

  return (
    <section ref={ref} className="site-dark relative flex min-h-[100svh] items-center" aria-labelledby="our-approach">
      <Edge color="dark" />
      {/* Intro state (large screens): title, three step names, and the marker the red circle grows from. */}
      <div aria-hidden="true" data-approach-intro="" className="absolute inset-0 hidden flex-col items-center justify-center text-center lg:flex">
        <p className="cine-label text-white/50">Our approach</p>
        <p className="cine-serif mt-4 text-[clamp(2rem,1rem+3.5vw,4.5rem)] leading-none text-white">Total Engagement Framework</p>
        <p className="mt-6 font-condensed text-lg uppercase tracking-[0.2em] text-white/55">
          {HOME.approach.map((a) => a.title).join('  ·  ')}
        </p>
        <span className="site-pulse absolute left-1/2 top-[68%] block h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-site-red" />
      </div>
      <div data-circle="" className="relative w-full self-stretch bg-site-red">
        <div className="site-container flex min-h-[100svh] flex-col justify-center py-24">
          <p className="cine-label text-white/80">Total Engagement Framework</p>
          <h2 id="our-approach" data-approach-title="" className="cine-display cine-lg mt-4 !text-white">
            Our Approach
          </h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
            {HOME.approach.map((a, i) => (
              <li key={a.title} data-approach-step="" className={`md:px-8 md:first:pl-0 ${i ? 'md:border-l md:border-white/35' : ''}`}>
                <p aria-hidden="true" className="font-condensed text-lg font-semibold text-white/75">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="cine-display mt-3 text-4xl !text-white">{a.title}</h3>
                <p className="mt-4 leading-relaxed text-white/90">{a.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  useSeo({
    title: 'RedFort Tech | Federal Contracting Services | IT Services',
    description:
      'RedFort Technologies offers expert cybersecurity solutions and IT services. Protect your business with advanced security and innovative IT support.',
    image: media(HOME.heroSlides[0]),
  });

  const latest = LISTED_POSTS.slice(0, 3);

  return (
    <>
      <HeroZoom />
      <WhoWeAre />
      <Offerings />
      <Capabilities />
      <Approach />

      {/* HM-06: Who we work with */}
      <section className="site-paper relative py-24 lg:py-32" aria-labelledby="partners">
        <Edge color="paper" />
        <div className="site-container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p data-fade="" className="cine-label text-site-red">
                Partners
              </p>
              <h2 id="partners" data-split="" className="cine-display cine-lg mt-4">
                Who We <span className="cine-serif">Work With</span>
              </h2>
            </div>
            <a data-fade="0.2" href="/it-infra-office-supplies/" className="site-link">
              IT Infra &amp; Office Supplies <Arrow />
            </a>
          </div>
          <ul data-stagger="" aria-label="Technology partners" className="mt-14 grid grid-cols-2 border-l border-t border-s-line sm:grid-cols-3 lg:grid-cols-6">
            {PARTNERS.map((p) => (
              <li key={p.name} data-spotlight="" className="group flex h-36 items-center justify-center border-b border-r border-s-line bg-white px-6 lg:h-40">
                {/* Logo files are padded squares; the solid round marks fill theirs, so they are
                    drawn smaller to sit at the same visual weight as the wordmarks. */}
                <img
                  src={media(p.logo)}
                  alt={p.name}
                  loading="lazy"
                  className={`${ROUND_MARKS.has(p.name) ? 'h-14' : 'h-24'} w-auto object-contain opacity-70 grayscale transition duration-500 group-hover:scale-[1.06] group-hover:opacity-100 group-hover:grayscale-0`}
                />
              </li>
            ))}
            {/* Closing cell keeps the wall complete on every column count. */}
            {Array.from({ length: partnerFill(PARTNERS.length) }, (_, i) => (
              <li
                key={`fill-${i}`}
                aria-hidden={i > 0 ? true : undefined}
                className={`items-center justify-center border-b border-r border-s-line bg-site-black ${i === 0 ? 'flex' : 'hidden lg:flex'}`}
              >
                {i === 0 && (
                  <a href="/it-infra-office-supplies/" className="group flex h-full w-full flex-col justify-between p-5 text-white">
                    <span className="cine-label text-white/55">GSA MAS</span>
                    <span className="flex items-end justify-between gap-3 font-condensed text-2xl font-semibold uppercase leading-none">
                      All partners
                      <ArrowUpRight className="h-5 w-5 text-site-red transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HM-07: Latest news — newest posts, not a hard-coded set */}
      <section className="site-light relative py-24 lg:py-32" aria-labelledby="latest-news">
        <Edge color="white" flip />
        <div className="site-container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeader eyebrow="Catch up with us" title="Latest News" id="latest-news" />
            <a data-fade="0.2" href="/blog/" className="site-btn site-btn-outline">
              All news &amp; articles <Arrow />
            </a>
          </div>
          <div data-stagger="" className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3">
            {latest.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Final scene: full red. */}
      <section className="site-dark relative isolate flex min-h-[80svh] items-center overflow-x-clip !bg-site-red py-28" aria-labelledby="home-cta">
        <Edge color="red" />
        {/* Outlined wordmark drifting behind the headline. Decorative. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-6 -z-10 overflow-hidden">
          <p className="site-marquee site-outline-text flex w-max gap-[0.3em] text-[clamp(6rem,4rem+10vw,16rem)] [animation-duration:40s]">
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>RedFort Technologies ·</span>
            ))}
          </p>
        </div>
        <div className="site-container">
          <h2 id="home-cta" data-split="" className="cine-display cine-xl max-w-6xl !text-white">
            Ready to talk about <span className="cine-serif">your agency’s needs?</span>
          </h2>
          <div data-fade="0.3" className="mt-14 flex flex-wrap gap-3">
            <a href="/contact/" className="site-btn site-btn-light">
              Contact us <Arrow />
            </a>
            <a href={COMPANY.phoneHref} className="site-btn site-btn-outline !border-white !text-white hover:!text-site-red">
              {COMPANY.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
