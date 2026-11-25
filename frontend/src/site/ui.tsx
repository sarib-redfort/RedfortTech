import React, { useEffect, useRef, useState } from 'react';
import { useHeroScene } from './motion';
import {
  AppWindow,
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Compass,
  Database,
  FileSearch,
  Handshake,
  Heart,
  Layers,
  LifeBuoy,
  Monitor,
  Phone,
  Plug,
  Route,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { COMPANY, media, isExternal } from './config';
import type { Partner, ServiceIcon } from './content';
import type { Product } from './data';
import { quote, useQuote, useWishlist, wishlist } from './lists';

// ── Links ──────────────────────────────────────────────────────────────────
// Internal links are plain <a>; SiteApp intercepts clicks and routes them
// client-side, so post bodies from WordPress get the same behaviour.
export const ExtLinkProps = (href: string) =>
  isExternal(href) && !href.startsWith('mailto:') && !href.startsWith('tel:')
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : {};

/** Arrow used inside buttons and links; slides right on hover. */
export const Arrow: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <ArrowRight className={`site-arrow ${className}`} aria-hidden="true" />
);

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ── Section edge (divider) ─────────────────────────────────────────────────
const EDGE = { white: '#ffffff', paper: '#f5f5f3', dark: '#13120d', red: '#de181b' } as const;
export type EdgeColor = keyof typeof EDGE;

/**
 * Angled divider between sections. Placed as the first child of a `relative`
 * section (without overflow-hidden), it rises out of the section's top edge
 * in the section's own colour, slicing diagonally across the end of the
 * section above. The slope grows in as it scrolls into view (motion.ts).
 */
export const Edge: React.FC<{ color: EdgeColor; flip?: boolean }> = ({ color, flip }) => (
  <svg
    aria-hidden="true"
    data-edge=""
    viewBox="0 0 1440 80"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] z-[1] block h-10 w-full sm:h-14 lg:h-20"
  >
    <polygon points={flip ? '0,0 1440,80 0,80' : '0,80 1440,0 1440,80'} fill={EDGE[color]} />
  </svg>
);

// ── Hero ───────────────────────────────────────────────────────────────────
interface HeroProps {
  /** One or more background photos (uploads-relative). Rotates every 6s when more than one. */
  slides: string[];
  /** First line white, second line red. */
  lines: [string, string] | [string];
  eyebrow?: string;
  intro?: string;
  actions?: React.ReactNode;
  crumbs?: { label: string; href?: string }[];
  size?: 'full' | 'tall' | 'medium' | 'short';
  /** Smaller type for sentence-length headlines. */
  long?: boolean;
  /** Strip along the bottom of the hero. */
  footer?: React.ReactNode;
  /** Homepage-style scroll scene on large screens: the hero pins while its photo opens to full bleed. */
  scene?: boolean;
}

export const PageHero: React.FC<HeroProps> = ({ slides, lines, eyebrow, intro, actions, crumbs, size = 'medium', long, footer, scene }) => {
  const [active, setActive] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  useHeroScene(heroRef, !!scene);
  useEffect(() => {
    if (slides.length < 2 || reducedMotion()) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % slides.length), 6500);
    return () => window.clearTimeout(t);
  }, [active, slides.length]);

  const heights = {
    full: 'min-h-[calc(100svh-4.5rem)] lg:min-h-[calc(100svh-6.75rem)]',
    tall: 'min-h-[34rem] lg:min-h-[44rem]',
    medium: 'min-h-[30rem] lg:min-h-[38rem]',
    short: 'min-h-[26rem] lg:min-h-[32rem]',
  };

  return (
    <section
      ref={heroRef}
      data-hero=""
      className={`site-dark relative isolate flex flex-col overflow-hidden ${heights[size]}`}
    >
      {/* A scene hero runs its own timeline on the photo, so it skips the parallax drift. */}
      <div data-parallax={scene ? undefined : ''} data-hero-win={scene ? '' : undefined} className="cine-duo cine-duo-soft !absolute inset-0 -z-20">
        {slides.map((src, i) => (
          <img
            key={src}
            src={media(src)}
            alt=""
            aria-hidden="true"
            // First slide is the LCP element: load it eagerly at high priority.
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : 'low'}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ${i === active ? 'site-kenburns' : ''}`}
            style={{ opacity: i === active ? 1 : 0 }}
          />
        ))}
      </div>
      {/* Scrim: solid behind the text, opening up towards the right. */}
      <div
        data-scrim=""
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(19,18,13,.92) 0%, rgba(19,18,13,.78) 40%, rgba(19,18,13,.35) 100%), linear-gradient(0deg, rgba(19,18,13,.55) 0%, rgba(19,18,13,0) 40%)',
        }}
      />

      <div className="site-container flex flex-1 items-center pb-28 pt-16 lg:pb-36 lg:pt-20">
        {/* With a scene, the copy shares the screen with the photo window (motion.ts measures this box). */}
        <div data-hero-copy="" className={scene ? 'max-w-4xl lg:max-w-[min(44rem,48vw)]' : 'max-w-4xl'}>
          {crumbs && (
            <div data-fade="0" className="mb-8 text-white/70">
              <Breadcrumbs items={crumbs} />
            </div>
          )}
          {eyebrow && (
            <p data-fade="0.05" className="site-eyebrow mb-6 !text-white/80">
              <span aria-hidden="true" className="mr-3 inline-block h-px w-8 bg-site-red align-middle" />
              {eyebrow}
            </p>
          )}
          <h1
            data-split=""
            className={
              long
                ? 'site-display !text-[clamp(2.25rem,1.2rem+3.4vw,4.5rem)] !text-white'
                : 'site-display !text-white'
            }
          >
            {lines[0]}
            {lines[1] && (
              <>
                {' '}
                <span className="site-red mt-1 block text-[1.08em] leading-[1.05] [text-shadow:0_2px_30px_rgba(0,0,0,.35)]">{lines[1]}</span>
              </>
            )}
          </h1>
          {intro && (
            <p data-fade="0.45" className="site-lead mt-7 max-w-2xl !text-white/85">
              {intro}
            </p>
          )}
          {actions && (
            <div data-fade="0.6" className="mt-10 flex flex-wrap gap-3">
              {actions}
            </div>
          )}
        </div>
      </div>

      {(footer || slides.length > 1) && (
        <div className="site-container pb-20 lg:pb-28">
          {slides.length > 1 && (
            <div className={`flex items-center gap-2 ${footer ? 'mb-8' : ''}`}>
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show background ${i + 1} of ${slides.length}`}
                  aria-pressed={i === active}
                  className="group flex h-8 items-center"
                >
                  <span className="relative block h-0.5 w-12 overflow-hidden bg-white/25 group-hover:bg-white/45">
                    {i === active && <span key={active} className="site-progress absolute inset-0 bg-white" />}
                  </span>
                </button>
              ))}
            </div>
          )}
          {footer}
        </div>
      )}
    </section>
  );
};

/** Compact dark header for listing, utility and article pages. */
export const PageHeader: React.FC<{
  title: React.ReactNode;
  eyebrow?: string;
  intro?: React.ReactNode;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
  narrow?: boolean;
}> = ({ title, eyebrow, intro, crumbs, children, narrow }) => (
  <section data-hero="" className="site-dark relative pb-24 pt-14 md:pb-32 md:pt-20">
    <div className={`site-container ${narrow ? 'max-w-4xl' : ''}`}>
      {crumbs && (
        <div data-fade="0" className="mb-8 text-s-muted">
          <Breadcrumbs items={crumbs} />
        </div>
      )}
      {eyebrow && (
        <p data-fade="0.05" className="site-eyebrow mb-5">
          {eyebrow}
        </p>
      )}
      <h1 data-split="" className="site-display !text-[clamp(2.25rem,1.2rem+3.4vw,4.5rem)] !text-white">
        {title}
      </h1>
      {intro && (
        <div data-fade="0.35" className="site-lead mt-6 max-w-2xl">
          {intro}
        </div>
      )}
      {children && (
        <div data-fade="0.45" className="mt-9">
          {children}
        </div>
      )}
    </div>
  </section>
);

// ── Section heading ────────────────────────────────────────────────────────
export const SectionHeader: React.FC<{
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: 'center' | 'left';
  as?: 'h2' | 'h3';
  id?: string;
  className?: string;
}> = ({ eyebrow, title, intro, align = 'left', as: Tag = 'h2', id, className = '' }) => (
  <div className={`${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}>
    {eyebrow && (
      <p data-fade="" className="site-eyebrow mb-5">
        {eyebrow}
      </p>
    )}
    <Tag id={id} data-split="" className="site-title">
      {title}
    </Tag>
    {intro && (
      <div data-fade="0.15" className="site-lead mt-6">
        {intro}
      </div>
    )}
  </div>
);

// ── Call to action band ────────────────────────────────────────────────────
export const CtaBand: React.FC<{ title: string; text?: string; actions?: React.ReactNode; id?: string }> = ({ title, text, actions, id }) => (
  <section className="site-dark relative isolate overflow-x-clip !bg-site-red py-20 md:py-28" aria-labelledby={id}>
    <Edge color="red" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden">
      <p className="site-marquee site-outline-text flex w-max gap-[0.3em] text-[clamp(5rem,3rem+8vw,12rem)] [animation-duration:45s]">
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i}>RedFort Technologies ·</span>
        ))}
      </p>
    </div>
    <div className="site-container grid items-end gap-10 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <h2 id={id} data-split="" className="site-title !text-white">
          {title}
        </h2>
        {text && (
          <p data-fade="0.15" className="site-lead mt-6 max-w-2xl !text-white/90">
            {text}
          </p>
        )}
      </div>
      <div data-fade="0.25" className="flex flex-wrap gap-3 lg:justify-end">
        {actions ?? (
          <>
            <a href="/contact/" className="site-btn site-btn-light">
              Contact us <Arrow />
            </a>
            <a href={COMPANY.phoneHref} className="site-btn site-btn-outline !border-white !text-white hover:!text-site-red">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {COMPANY.phone}
            </a>
          </>
        )}
      </div>
    </div>
  </section>
);

// ── Image with scroll reveal ───────────────────────────────────────────────
export const RevealImage: React.FC<{ src: string; alt: string; className?: string; ratio?: string }> = ({
  src,
  alt,
  className = '',
  ratio = 'aspect-[4/3]',
}) => (
  <div data-reveal="" className={`site-media cine-duo ${ratio} ${className}`}>
    {/* Taller than the frame so the photo can drift inside it (data-drift, large screens). */}
    <div data-drift="" className="absolute inset-x-0 -inset-y-[7%]">
      <img src={media(src)} alt={alt} loading="lazy" decoding="async" />
    </div>
  </div>
);

// ── Icons for service cards ────────────────────────────────────────────────
const ICONS: Record<ServiceIcon, React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>> = {
  shield: ShieldCheck,
  audit: FileSearch,
  monitor: Monitor,
  chart: BarChart3,
  route: Route,
  layers: Layers,
  users: Users,
  handshake: Handshake,
  userCheck: UserCheck,
  wallet: Wallet,
  cloud: Cloud,
  database: Database,
  plug: Plug,
  appWindow: AppWindow,
  compass: Compass,
  lifebuoy: LifeBuoy,
};

export const ServiceIconView: React.FC<{ name: ServiceIcon; className?: string }> = ({ name, className = 'h-9 w-9' }) => {
  const Icon = ICONS[name];
  return <Icon className={`text-site-red ${className}`} strokeWidth={1.5} aria-hidden={true} />;
};

// ── "We work with passion" block (GC-14) ───────────────────────────────────
export const PassionBlock: React.FC<{ heading: string; html: string; image: string }> = ({ heading, html, image }) => (
  <section className="site-dark relative py-24 md:py-32" aria-labelledby="passion-heading">
    <Edge color="dark" />
    <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
      <div className="relative">
        <RevealImage src={image} alt="" ratio="aspect-[4/5] lg:aspect-[5/6]" />
        <p aria-hidden="true" data-fade="0.3" className="absolute -bottom-6 left-6 bg-site-red px-6 py-4 font-condensed text-3xl font-bold uppercase leading-none text-white sm:left-10 sm:text-4xl">
          We work
          <br />
          with passion
        </p>
      </div>
      <div>
        <p className="sr-only">We work with passion</p>
        <h2 id="passion-heading" data-split="" className="site-title !text-[clamp(1.75rem,1.3rem+1.6vw,2.75rem)]">
          {heading}
        </h2>
        <div data-fade="0.15" className="site-prose mt-8" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  </section>
);

// ── Partner logos ──────────────────────────────────────────────────────────
export const LogoMarquee: React.FC<{ partners: Partner[] }> = ({ partners }) => (
  <div
    className="relative overflow-hidden"
    style={{
      maskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
      WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
    }}
  >
    {/* Duplicate the row so the CSS marquee loops seamlessly; the copy is hidden from assistive tech. */}
    <ul className="site-marquee flex w-max items-center" aria-label="Technology partners">
      {[...partners, ...partners].map((p, i) => (
        <li
          key={p.name + i}
          aria-hidden={i >= partners.length ? true : undefined}
          className="group flex h-28 w-52 shrink-0 items-center justify-center border-r border-s-line px-8"
        >
          <img
            src={media(p.logo)}
            alt={i < partners.length ? p.name : ''}
            loading="eager"
            decoding="async"
            width={144}
            height={72}
            className="max-h-16 w-auto object-contain opacity-70 mix-blend-multiply grayscale transition duration-500 group-hover:opacity-100 group-hover:grayscale-0"
          />
        </li>
      ))}
    </ul>
  </div>
);

// ── Pagination ─────────────────────────────────────────────────────────────
/** WordPress-style pagination: 1 2 3 … 247 248 249. `href(n)` builds each page URL. */
export const Pagination: React.FC<{ page: number; pages: number; href: (n: number) => string }> = ({ page, pages, href }) => {
  if (pages <= 1) return null;
  const nums = new Set<number>([1, 2, pages - 1, pages, page - 1, page, page + 1]);
  const list = [...nums].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const cells: (number | 'gap')[] = [];
  list.forEach((n, i) => {
    if (i && n - list[i - 1] > 1) cells.push('gap');
    cells.push(n);
  });
  const cls = 'flex h-11 min-w-11 items-center justify-center px-2 font-display text-sm font-bold transition-colors';
  return (
    <nav aria-label="Pagination" className="mt-16 flex flex-wrap items-center justify-center gap-1">
      {page > 1 && (
        <a href={href(page - 1)} className={`${cls} text-s-strong hover:text-site-red`} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
      {cells.map((c, i) =>
        c === 'gap' ? (
          <span key={`g${i}`} className={`${cls} text-s-muted`} aria-hidden="true">
            …
          </span>
        ) : (
          <a
            key={c}
            href={href(c)}
            aria-current={c === page ? 'page' : undefined}
            className={`${cls} ${c === page ? 'bg-site-black text-white' : 'text-s-strong hover:text-site-red'}`}
          >
            {c}
          </a>
        )
      )}
      {page < pages && (
        <a href={href(page + 1)} className={`${cls} text-s-strong hover:text-site-red`} aria-label="Next page">
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
    </nav>
  );
};

// ── Products ───────────────────────────────────────────────────────────────
export const ProductImage: React.FC<{ src: string; alt: string; className?: string; eager?: boolean }> = ({
  src,
  alt,
  className = '',
  eager,
}) =>
  src ? (
    <img src={media(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`object-contain ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-site-paper text-center ${className}`}>
      <span className="px-4 text-xs font-semibold uppercase tracking-widest text-[#67645e]">Image coming soon</span>
    </div>
  );

export const WishButton: React.FC<{ product: Product; variant?: 'icon' | 'full' }> = ({ product, variant = 'icon' }) => {
  const items = useWishlist();
  const on = items.some((i) => i.slug === product.slug);
  const label = on ? `Remove ${product.sku} from wishlist` : `Add ${product.sku} to wishlist`;
  return (
    <button
      type="button"
      onClick={() => wishlist.toggle({ slug: product.slug, sku: product.sku, name: product.name, thumb: product.thumb })}
      aria-pressed={on}
      aria-label={variant === 'icon' ? label : undefined}
      className={
        variant === 'icon'
          ? 'flex h-10 w-10 items-center justify-center rounded-full bg-white text-site-black shadow-[0_1px_3px_rgba(0,0,0,.12)] transition-colors hover:text-site-red'
          : 'site-btn site-btn-outline'
      }
    >
      <Heart className={`h-5 w-5 ${on ? 'fill-site-red text-site-red' : ''}`} aria-hidden="true" />
      {variant === 'full' && (on ? 'In wishlist' : 'Add to wishlist')}
    </button>
  );
};

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const items = useQuote();
  const inQuote = items.some((i) => i.slug === product.slug);
  const href = `/product/${product.slug}/`;
  return (
    <article data-spotlight="" className="group relative flex h-full flex-col border border-s-line bg-white transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-s-strong hover:shadow-[0_18px_40px_-24px_rgba(19,18,13,.45)]">
      <div className="relative aspect-square overflow-hidden p-5">
        <ProductImage src={product.thumb} alt="" className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute right-3 top-3 z-10">
          <WishButton product={product} />
        </div>
      </div>
      <div className="flex flex-1 flex-col border-t border-s-line p-4 sm:p-5">
        {product.category && <p className="truncate text-xs font-medium text-s-muted">{product.category.name}</p>}
        <h3 className="mt-1 font-display text-[0.9375rem] font-bold tracking-normal text-s-strong">
          <a href={href} className="after:absolute after:inset-0 after:content-[''] group-hover:text-site-red">
            {product.sku}
          </a>
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-snug text-s-muted">{product.name !== product.sku ? product.name : ''}</p>
        <div className="relative z-10 mt-auto pt-4">
          <button
            type="button"
            className={`site-btn site-btn-sm w-full ${inQuote ? 'site-btn-dark' : 'site-btn-outline'}`}
            onClick={() => quote.add({ slug: product.slug, sku: product.sku, name: product.name })}
            aria-label={inQuote ? `Add another ${product.sku} to quote` : `Add ${product.sku} to quote`}
          >
            {inQuote ? 'Added — add more' : 'Add to quote'}
          </button>
        </div>
      </div>
    </article>
  );
};

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6" aria-busy="true" aria-label="Loading products">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="animate-pulse border border-s-line">
        <div className="aspect-square bg-s-surface" />
        <div className="space-y-2 p-4">
          <div className="h-3 w-1/2 bg-s-surface" />
          <div className="h-4 w-2/3 bg-s-surface" />
        </div>
      </div>
    ))}
  </div>
);

export const Breadcrumbs: React.FC<{ items: { label: string; href?: string }[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="text-sm">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {items.map((it, i) => (
        <li key={i} className="flex min-w-0 items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="opacity-50">/</span>}
          {it.href ? (
            <a href={it.href} className="opacity-80 transition-opacity hover:opacity-100">
              {it.label}
            </a>
          ) : (
            <span aria-current="page" className="line-clamp-1 font-semibold">
              {it.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);
