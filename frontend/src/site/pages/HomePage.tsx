import React from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { COMPANY, formatDate, media } from '../config';
import { HOME, PARTNERS } from '../content';
import { LISTED_POSTS, POST_CATEGORIES } from '../data';
import { Logo } from '../Header';
import { useSeo } from '../seo';
import { Arrow, CtaBand, Edge, ExtLinkProps, SectionHeader } from '../ui';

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
    <article className="group relative flex h-full flex-col">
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

/** Partner names whose logo is a solid circle rather than a wordmark (matches PARTNERS[].name). */
const ROUND_MARKS = new Set(['Dell', 'HP']);

const CREDENTIALS = [
  { label: 'Quality', value: 'ISO 9001:2015' },
  { label: 'Maturity', value: 'CMMI Level 1' },
  { label: 'Headquarters', value: 'Falls Church, VA' },
];

/** One title style for every card on the home page (offers, capabilities, approach). */
const CARD_TITLE = 'cine-display text-[clamp(1.5rem,1.25rem+0.8vw,2rem)] !leading-none';

/** Card photos live in /public/images (bundled with the site); older entries are WordPress uploads. */
const cardImage = (p: string) => (p.startsWith('/images/') ? p : media(p));

/** "01 / 04" counter above card titles. */
const Counter: React.FC<{ i: number; n: number; className?: string }> = ({ i, n, className = 'text-site-red' }) => (
  <span aria-hidden="true" className={`block font-condensed text-lg font-semibold ${className}`}>
    {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
  </span>
);

// ── Chapter 1: hero. Full-bleed photo under the headline. ─────────────────
const HeroZoom: React.FC = () => {
  const [l1, l2] = HOME.heroLines;

  return (
    <section
      data-hero=""
      data-hero-overlay=""
      className="relative isolate -mt-[4.5rem] flex h-[100svh] min-h-[38rem] flex-col overflow-hidden bg-site-black text-white"
      aria-labelledby="hero-title"
    >
      <div className="cine-duo cine-duo-soft absolute inset-0 -z-10">
        <img src={media(HOME.heroSlides[0])} alt="" fetchPriority="high" decoding="async" />
      </div>
      {/* Darkening behind the text. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(19,18,13,.9),rgba(19,18,13,.35)_60%,rgba(19,18,13,.55))]" />

      <div className="site-container relative flex flex-1 flex-col items-center justify-center pt-20 text-center">
        <p data-fade="0.2" className="cine-label mb-8 text-white/70">
          RedFort Technologies · Falls Church, Virginia
        </p>
        <h1 id="hero-title" className="w-full">
          <span data-split="" className="cine-display cine-xl block !text-white">
            {l1}
          </span>
          <span data-fade="0.6" className="cine-serif mt-2 block text-[clamp(2.5rem,1rem+5.5vw,7rem)] leading-none text-site-red [text-shadow:0_2px_30px_rgba(0,0,0,.35)]">
            {l2}
          </span>
        </h1>
        <div data-fade="0.8" className="mt-12 flex flex-wrap justify-center gap-3">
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
        <div className="flex flex-wrap items-end justify-between gap-8 border-t border-white/20 pt-7">
          <dl className="grid flex-1 grid-cols-2 gap-x-10 gap-y-5 sm:grid-cols-3">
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

// ── Who we are. ───────────────────────────────────────────────────────────
const WhoWeAre: React.FC = () => (
  <section className="site-light relative py-24 lg:py-32" aria-labelledby="who-we-are">
    <Edge color="white" />
    <div className="site-container grid gap-10 pt-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <SectionHeader eyebrow="About RedFort Tech" title="Who We Are" id="who-we-are" />
      <div>
        <p data-fade="" className="site-lead text-justify">
          {HOME.whoWeAre}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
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

// ── What we offer: two cards per row. ─────────────────────────────────────
const Offerings: React.FC = () => (
  <section className="site-dark relative py-24 lg:py-32" aria-labelledby="offerings">
    <Edge color="dark" flip />
    <div className="site-container pt-8">
      <SectionHeader eyebrow="RedFort Tech" title="What We Offer" id="offerings" />
      <ul data-stagger="" className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
        {HOME.cards.map((c, i) => (
          <li key={c.title} className="group relative flex flex-col">
            <div className="cine-duo aspect-[16/10]">
              <img src={cardImage(c.image)} alt="" loading="lazy" />
            </div>
            <div className="flex flex-1 flex-col pt-7">
              <Counter i={i} n={HOME.cards.length} />
              <h3 className={`${CARD_TITLE} mt-3`}>
                <NoBreakHyphens text={c.title} />
              </h3>
              <p className="mt-4 leading-relaxed text-s-muted">{c.text}</p>
              <a href={c.href} {...ExtLinkProps(c.href)} className="site-link mt-auto self-start pt-6 after:absolute after:inset-0 after:content-['']">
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

// ── Capabilities: three cards in one row. ─────────────────────────────────

const Capabilities: React.FC = () => (
  <section className="site-light relative py-24 lg:py-32" aria-labelledby="what-we-do">
    <Edge color="white" />
    <div className="site-container">
      <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <SectionHeader eyebrow="What we do" title="Our Capabilities" id="what-we-do" />
        <p data-fade="0.15" className="site-lead text-justify">
          {HOME.whatWeDo}
        </p>
      </div>
      <ul data-stagger="" className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {HOME.capabilities.map((c, i) => (
          <li key={c.title} className="group relative flex flex-col">
            <div className="cine-duo aspect-[4/3]">
              <img src={cardImage(c.image)} alt="" loading="lazy" />
            </div>
            <div className="flex flex-1 flex-col pt-7">
              <Counter i={i} n={HOME.capabilities.length} />
              <h3 className={`${CARD_TITLE} mt-3`}>
                <a href={c.href} className="after:absolute after:inset-0 after:content-['']">
                  {c.title}
                </a>
              </h3>
              <p className="mt-4 leading-relaxed text-s-muted">{c.text}</p>
              <span aria-hidden="true" className="site-link mt-auto self-start pt-6">
                Explore <Arrow />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

// ── Approach. ─────────────────────────────────────────────────────────────
const Approach: React.FC = () => (
  <section className="site-dark relative py-24 lg:py-32" aria-labelledby="our-approach">
    <Edge color="dark" />
    <div className="site-container">
      <SectionHeader eyebrow="Total Engagement Framework" title="Our Approach" id="our-approach" />
      <ol data-stagger="" className="mt-14 grid gap-12 md:grid-cols-3 md:gap-0">
        {HOME.approach.map((a, i) => (
          <li key={a.title} className={`md:px-10 md:first:pl-0 md:last:pr-0 ${i ? 'md:border-l md:border-white/25' : ''}`}>
            <Counter i={i} n={HOME.approach.length} className="text-white/70" />
            <h3 className={`${CARD_TITLE} mt-3`}>{a.title}</h3>
            <p className="site-lead mt-5 !text-white/90">{a.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

// ── Who we work with: heading on the left, an even logo grid on the right. ──
const Partners: React.FC = () => (
  <section className="site-paper relative py-24 lg:py-32" aria-labelledby="partners">
    <Edge color="paper" />
    <div className="site-container grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <div>
        <SectionHeader eyebrow="Partners" title="Who We Work With" id="partners" />
        <a data-fade="0.2" href="/it-infra-office-supplies/" className="site-link mt-8">
          IT Infra &amp; Office Supplies <Arrow />
        </a>
      </div>
      {/* 11 logos + the closing link = 12 cells: full rows at 2, 3 and 4 columns. */}
      <ul data-stagger="" aria-label="Technology partners" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {PARTNERS.map((p) => (
          <li key={p.name} className="flex h-28 items-center justify-center border border-s-line bg-white px-5 transition-colors duration-300 hover:border-s-line-strong">
            {/* Logo files are padded squares; the solid round marks fill theirs, so they are
                drawn smaller to sit at the same visual weight as the wordmarks. */}
            <img src={media(p.logo)} alt={p.name} loading="lazy" className={`${ROUND_MARKS.has(p.name) ? 'h-12' : 'h-20'} w-auto object-contain`} />
          </li>
        ))}
        <li className="flex h-28">
          <a href="/it-infra-office-supplies/" className="group flex h-full w-full flex-col justify-between bg-site-black p-5 text-white">
            <span className="cine-label text-white/55">Partners</span>
            <span className="flex items-end justify-between gap-3 font-condensed text-xl font-semibold uppercase leading-none">
              View all
              <ArrowUpRight className="h-5 w-5 text-site-red" aria-hidden="true" />
            </span>
          </a>
        </li>
      </ul>
    </div>
  </section>
);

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
      <Partners />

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

      <CtaBand id="home-cta" title="Ready to talk about your agency’s needs?" />
    </>
  );
};
