import React, { useEffect, useState } from 'react';
import {
  AppWindow,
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
  Plug,
  Route,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { media, isExternal } from './config';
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

// ── Hero ───────────────────────────────────────────────────────────────────
interface HeroProps {
  slides: string[];
  /** 'red' = home/about style (Archivo Narrow, white + red); 'split' = service style (white + red). */
  variant: 'red' | 'split';
  lines: [string, string] | [string];
  intro?: string;
  /** Dark overlay strength for 'split'. */
  overlay?: number;
  size?: 'tall' | 'medium' | 'short';
  /** CSS background colour behind the image (for transparent PNG heroes). */
  backdrop?: string;
  /** Small label above the title. */
  eyebrow?: string;
  /** Buttons under the title. */
  actions?: React.ReactNode;
  /** Colour of the next section: draws a wave divider into it. */
  waveTo?: string;
  /** Extra bottom padding when the next section is pulled up over the hero. */
  overlapped?: boolean;
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const PageHero: React.FC<HeroProps> = ({
  slides,
  variant,
  lines,
  intro,
  overlay = 0.62,
  size = 'medium',
  backdrop = '#13120d',
  eyebrow,
  actions,
  waveTo,
  overlapped,
}) => {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (slides.length < 2 || reducedMotion()) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % slides.length), 6000);
    return () => window.clearInterval(t);
  }, [slides.length]);

  const heights = {
    tall: 'min-h-[30rem] md:min-h-[38rem] lg:min-h-[44rem]',
    medium: 'min-h-[24rem] md:min-h-[32rem]',
    short: 'min-h-[18rem] md:min-h-[22rem]',
  };

  return (
    <section
      data-hero=""
      className={`relative isolate flex items-center overflow-hidden ${heights[size]}`}
      style={{ background: backdrop }}
    >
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
          className="absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-[1200ms]"
          style={{ opacity: i === active ? 1 : 0 }}
        />
      ))}
      {/* Scrim: dark on the text side and along the bottom so the title reads on any photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            variant === 'red'
              ? 'linear-gradient(90deg, rgba(12,12,16,.82) 0%, rgba(12,12,16,.58) 45%, rgba(12,12,16,.2) 100%), linear-gradient(0deg, rgba(12,12,16,.55) 0%, rgba(12,12,16,0) 45%)'
              : `linear-gradient(90deg, rgba(14,14,20,${Math.min(0.92, overlay + 0.2)}) 0%, rgba(14,14,20,${overlay}) 60%, rgba(14,14,20,${Math.max(0.25, overlay - 0.2)}) 100%)`,
        }}
      />
      {/* Abstract: red rings in the hero corner. */}
      <svg aria-hidden="true" viewBox="0 0 400 400" className="site-float pointer-events-none absolute -right-24 -top-24 -z-10 hidden h-[26rem] w-[26rem] text-site-red opacity-25 md:block">
        <circle cx="200" cy="200" r="198" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="150" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 10" />
        <circle cx="200" cy="200" r="100" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className={`site-container py-16 ${overlapped ? 'pb-28 lg:pb-40' : waveTo ? 'pb-24' : ''}`}>
        {eyebrow && (
          <p className="site-hero-in mb-5 flex items-center gap-3 font-mont text-xs font-semibold uppercase tracking-[0.22em] text-white/85 sm:text-sm">
            <span aria-hidden="true" className="h-0.5 w-10 bg-site-red" />
            {eyebrow}
          </p>
        )}
        {variant === 'red' ? (
          <h1 className="font-narrow text-[2.75rem] font-bold uppercase leading-[1] tracking-[0.01em] [text-shadow:0_2px_24px_rgba(0,0,0,.5)] sm:text-6xl lg:text-[5.5rem]">
            {lines.map((l, i) => (
              <span
                key={i}
                className={`site-hero-in block ${i === lines.length - 1 ? 'text-site-red' : 'text-white'}`}
                style={{ animationDelay: `${120 + i * 140}ms` }}
              >
                {l}
                {i < lines.length - 1 && ' '}
              </span>
            ))}
          </h1>
        ) : (
          <h1 className="max-w-4xl font-mont uppercase leading-[1.08]">
            <span className="site-hero-in block text-[1.75rem] font-normal tracking-[0.02em] text-white sm:text-5xl lg:text-[4.125rem]">
              {lines[0]}
              {lines[1] ? ' ' : ''}
            </span>
            {lines[1] && (
              <span
                className="site-hero-in mt-1 block text-[1.875rem] font-bold tracking-[0.02em] text-site-red sm:text-5xl lg:text-[4.375rem]"
                style={{ animationDelay: '140ms' }}
              >
                {lines[1]}
              </span>
            )}
          </h1>
        )}
        {intro && (
          <p className="site-hero-in mt-6 max-w-2xl text-lg leading-relaxed text-white/90 md:text-xl" style={{ animationDelay: '280ms' }}>
            {intro}
          </p>
        )}
        {actions && (
          <div className="site-hero-in mt-8 flex flex-wrap gap-3" style={{ animationDelay: '380ms' }}>
            {actions}
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div className={`absolute left-1/2 z-10 hidden -translate-x-1/2 gap-2 md:flex ${overlapped ? 'bottom-24 lg:bottom-32' : 'bottom-6'}`}>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show background ${i + 1} of ${slides.length}`}
              aria-pressed={i === active}
              className="group flex h-8 items-center px-1"
            >
              <span
                className={`block h-1.5 transition-all duration-300 ${i === active ? 'w-8 bg-site-red' : 'w-4 bg-white/50 group-hover:bg-white'}`}
              />
            </button>
          ))}
        </div>
      )}

      {waveTo && <Divider variant="wave" to={waveTo} overlay />}
    </section>
  );
};

/** Section background colours, for matching divider fills. */
export const BG = {
  white: '#ffffff',
  gray: '#f5f5f3',
  red: '#de181b',
  band: '#1c1b17',
  cream: '#f7f6f4',
  slate: '#24231e',
  dark: '#13120d',
} as const;

// ── Section dividers (abstract wave / angle edges) ─────────────────────────
const SHAPES = {
  wave: {
    fill: 'M0,52 C180,92 360,12 600,38 C840,64 1020,96 1260,52 C1350,36 1400,34 1440,38 L1440,100 L0,100 Z',
    line: 'M0,36 C180,76 360,-4 600,22 C840,48 1020,80 1260,36 C1350,20 1400,18 1440,22',
  },
  angle: {
    fill: 'M0,100 L1440,18 L1440,100 Z',
    line: 'M0,86 L1440,4',
  },
  curve: {
    fill: 'M0,30 Q720,130 1440,30 L1440,100 L0,100 Z',
    line: 'M0,14 Q720,114 1440,14',
  },
} as const;

/**
 * Decorative edge between two sections: the shape is filled with the next
 * section's colour and traced by a thin red line that draws in on scroll.
 * `overlay` places it over the bottom of the previous section instead of
 * taking up its own space.
 */
export const Divider: React.FC<{
  to: string;
  from?: string;
  variant?: keyof typeof SHAPES;
  flip?: boolean;
  overlay?: boolean;
  line?: boolean;
}> = ({ to, from = 'transparent', variant = 'wave', flip, overlay, line = true }) => {
  const s = SHAPES[variant];
  return (
    <div
      aria-hidden="true"
      data-divider=""
      className={overlay ? 'pointer-events-none absolute inset-x-0 bottom-0 z-[1]' : 'pointer-events-none relative'}
      style={{ background: from }}
    >
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="block h-10 w-full sm:h-14 lg:h-20"
        style={flip ? { transform: 'scaleX(-1)' } : undefined}
      >
        <path d={s.fill} fill={to} />
        {line && <path className="site-draw" d={s.line} fill="none" stroke="#de181b" strokeWidth="2" vectorEffect="non-scaling-stroke" pathLength={1} />}
      </svg>
    </div>
  );
};

/** Faint dotted grid used as a corner accent inside sections. */
export const DotGrid: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden="true" className={`pointer-events-none absolute ${className}`} width="160" height="120" viewBox="0 0 160 120">
    <defs>
      <pattern id="site-dots" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="2" fill="currentColor" />
      </pattern>
    </defs>
    <rect width="160" height="120" fill="url(#site-dots)" />
  </svg>
);

// ── Section heading ────────────────────────────────────────────────────────
export const SectionHeading: React.FC<{
  eyebrow?: string;
  title: string;
  align?: 'center' | 'left';
  tone?: 'dark' | 'light';
  as?: 'h2' | 'h3';
  id?: string;
}> = ({ eyebrow, title, align = 'center', tone = 'dark', as: Tag = 'h2', id }) => (
  <div className={align === 'center' ? 'text-center' : ''}>
    {eyebrow && <p className={`site-eyebrow mb-3 ${tone === 'light' ? '!text-white/70' : ''}`}>{eyebrow}</p>}
    <Tag id={id} className={`site-h2 ${tone === 'light' ? '!text-site-red' : ''}`}>
      {title}
    </Tag>
    <span className={`site-rule mt-5 ${align === 'center' ? 'mx-auto' : ''}`} aria-hidden="true" />
  </div>
);

/** Dark band with a centered red heading (Our Approach / Who We Work With). */
export const BandHeading: React.FC<{ title: string; id?: string }> = ({ title, id }) => (
  <div className="bg-site-band py-8 text-center md:py-10">
    <h2 id={id} className="site-h2 !text-site-red">
      {title}
    </h2>
  </div>
);

// ── Icons for service cards ────────────────────────────────────────────────
const ICONS: Record<ServiceIcon, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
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

export const ServiceIconView: React.FC<{ name: ServiceIcon }> = ({ name }) => {
  const Icon = ICONS[name];
  return <Icon className="h-11 w-11 text-site-red" aria-hidden={true} />;
};

// ── "We work with passion" block (GC-14) ───────────────────────────────────
export const PassionBlock: React.FC<{ heading: string; html: string }> = ({ heading, html }) => (
  <section className="relative isolate bg-site-slate py-16 md:py-24" aria-labelledby="passion-heading">
    <img
      src={media('2024/04/blocks-image-63.jpg')}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className="absolute inset-0 -z-10 h-full w-full object-cover opacity-15"
    />
    <div className="site-container">
      <div className="grid overflow-hidden shadow-2xl md:grid-cols-2">
        <div className="flex items-center bg-site-red px-8 py-12 md:px-14 md:py-16">
          <p
            aria-hidden="true"
            className="font-mont text-5xl font-bold uppercase leading-[1.05] tracking-wide text-white sm:text-6xl lg:text-[5.25rem]"
          >
            We
            <br />
            Work
            <br />
            With
            <br />
            Passion
          </p>
        </div>
        <div className="bg-white px-8 py-12 md:px-14 md:py-16">
          <p className="sr-only">We work with passion</p>
          <h2 id="passion-heading" className="font-mont text-lg font-bold uppercase tracking-wide text-black">
            {heading}
          </h2>
          <div className="site-prose mt-5 !text-base" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </div>
  </section>
);

// ── Partner logos ──────────────────────────────────────────────────────────
export const LogoMarquee: React.FC<{ partners: Partner[] }> = ({ partners }) => (
  <div className="relative overflow-hidden py-10" role="list" aria-label="Technology partners">
    {/* Duplicate the row so the CSS marquee loops seamlessly; the copy is hidden from assistive tech. */}
    <div className="site-marquee flex w-max items-center gap-14">
      {[...partners, ...partners].map((p, i) => (
        <div
          key={p.name + i}
          role={i < partners.length ? 'listitem' : undefined}
          aria-hidden={i >= partners.length ? true : undefined}
          className="flex h-20 w-36 shrink-0 items-center justify-center"
        >
          <img src={media(p.logo)} alt={i < partners.length ? p.name : ''} loading="eager" decoding="async" width={144} height={80} className="max-h-20 w-auto object-contain grayscale transition duration-300 hover:grayscale-0" />
        </div>
      ))}
    </div>
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white" />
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
  const cls = 'flex h-10 min-w-10 items-center justify-center px-2 font-mont text-sm font-semibold';
  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-1">
      {page > 1 && (
        <a href={href(page - 1)} className={`${cls} text-site-ink hover:bg-site-gray`} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
      {cells.map((c, i) =>
        c === 'gap' ? (
          <span key={`g${i}`} className={`${cls} text-site-muted`} aria-hidden="true">
            …
          </span>
        ) : (
          <a
            key={c}
            href={href(c)}
            aria-current={c === page ? 'page' : undefined}
            className={`${cls} ${c === page ? 'bg-site-ink text-white' : 'text-site-ink hover:bg-site-gray'}`}
          >
            {c}
          </a>
        )
      )}
      {page < pages && (
        <a href={href(page + 1)} className={`${cls} text-site-ink hover:bg-site-gray`} aria-label="Next page">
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
    <div className={`flex items-center justify-center bg-site-gray text-center ${className}`}>
      <span className="px-4 font-mont text-xs font-semibold uppercase tracking-widest text-site-muted">Image coming soon</span>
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
          ? 'flex h-10 w-10 items-center justify-center bg-white/90 text-site-ink shadow-sm transition-colors hover:text-site-red'
          : 'site-btn'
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
    <article className="group relative flex h-full flex-col border border-site-line bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-white p-4">
        <ProductImage src={product.thumb} alt="" className="h-full w-full transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute right-2 top-2 z-10">
          <WishButton product={product} />
        </div>
      </div>
      <div className="flex flex-1 flex-col border-t border-site-line p-4 text-center">
        {product.category && (
          <p className="truncate font-mont text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-site-muted">
            {product.category.name}
          </p>
        )}
        <h3 className="mt-1 font-mont text-xs font-bold uppercase tracking-normal text-site-ink sm:text-sm sm:tracking-wide">
          <a href={href} className="after:absolute after:inset-0 after:content-[''] hover:text-site-red">
            {product.sku}
          </a>
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-snug text-site-muted">{product.name !== product.sku ? product.name : ''}</p>
        <div className="relative z-10 mt-auto pt-4">
          <button
            type="button"
            className={`site-btn w-full !min-h-10 !text-[0.6875rem] ${inQuote ? 'site-btn-solid' : ''}`}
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
      <div key={i} className="animate-pulse border border-site-line">
        <div className="aspect-square bg-site-gray" />
        <div className="space-y-2 p-4">
          <div className="mx-auto h-3 w-1/2 bg-site-gray" />
          <div className="mx-auto h-4 w-2/3 bg-site-gray" />
        </div>
      </div>
    ))}
  </div>
);

export const Breadcrumbs: React.FC<{ items: { label: string; href?: string }[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="text-sm">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {it.href ? (
            <a href={it.href} className="opacity-80 hover:underline hover:opacity-100">
              {it.label}
            </a>
          ) : (
            <span aria-current="page" className="font-semibold">
              {it.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);
