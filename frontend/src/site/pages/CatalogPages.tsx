import React, { useEffect, useMemo, useState } from 'react';
import { Check, Minus, Plus, Search } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { media } from '../config';
import { CATEGORIES, Product, ProductCategory, useProducts } from '../data';
import { quote, useQuote } from '../lists';
import { useSeo } from '../seo';
import { Arrow, Breadcrumbs, Edge, PageHeader, PageHero, Pagination, ProductCard, ProductGridSkeleton, ProductImage, RevealImage, SectionHeader, WishButton } from '../ui';
import { NotFoundPage } from './NotFoundPage';

// ── Sorting ────────────────────────────────────────────────────────────────
// The source offered popularity/rating/price sorts with no prices or ratings
// behind them; only sorts that change the order are offered here.
const SORTS = {
  default: { label: 'Default sorting', fn: null },
  'name-asc': { label: 'Name: A to Z', fn: (a: Product, b: Product) => a.name.localeCompare(b.name) },
  'name-desc': { label: 'Name: Z to A', fn: (a: Product, b: Product) => b.name.localeCompare(a.name) },
  'sku-desc': { label: 'SKU: Z to A', fn: (a: Product, b: Product) => b.sku.localeCompare(a.sku) },
} as const;
type SortKey = keyof typeof SORTS;

const matches = (p: Product, q: string) => {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = `${p.sku} ${p.name} ${p.category?.name ?? ''}`.toLowerCase();
  return terms.every((t) => hay.includes(t));
};

/** Pill used for category and filter chips. */
export const chipCls = (active: boolean) =>
  `inline-flex min-h-10 items-center gap-2 whitespace-nowrap border px-4 text-sm font-semibold transition-colors ${
    active ? 'border-site-black bg-site-black text-white' : 'border-s-line-strong text-s-strong hover:border-s-strong'
  }`;

// ── Shared listing ─────────────────────────────────────────────────────────
interface ListingProps {
  /** null = all products */
  category: ProductCategory | null;
  page: number;
  perPage: number;
  /** Base path for pagination, e.g. `/shop/` → `/shop/page/2/`. */
  basePath: string;
  showToolbar?: boolean;
  headingId?: string;
}

export const ProductListing: React.FC<ListingProps> = ({ category, page, perPage, basePath, showToolbar = true }) => {
  const { search, navigate } = useRouter();
  const products = useProducts();
  const params = new URLSearchParams(search);
  const sort = (params.get('orderby') as SortKey) in SORTS ? (params.get('orderby') as SortKey) : 'default';
  const q = params.get('q') ?? '';
  const [draft, setDraft] = useState(q);
  useEffect(() => setDraft(q), [q]);

  const filtered = useMemo(() => {
    if (!products) return null;
    let list = category ? products.filter((p) => p.category?.slug === category.slug) : products;
    if (q.trim()) list = list.filter((p) => matches(p, q));
    const fn = SORTS[sort].fn;
    return fn ? [...list].sort(fn) : list;
  }, [products, category, q, sort]);

  const qs = (over: Record<string, string>) => {
    const p = new URLSearchParams(search);
    Object.entries(over).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    const s = p.toString();
    return s ? `?${s}` : '';
  };
  const pageHref = (n: number) => (n === 1 ? basePath : `${basePath}page/${n}/`) + qs({});

  if (!filtered) return <ProductGridSkeleton count={perPage} />;

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * perPage, current * perPage);
  const from = filtered.length ? (current - 1) * perPage + 1 : 0;
  const to = Math.min(current * perPage, filtered.length);

  return (
    <div>
      {showToolbar && (
        <div className="mb-10 flex flex-col gap-4 border-y border-s-line py-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-s-muted" aria-live="polite">
            {filtered.length ? `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${filtered.length.toLocaleString()} results` : 'No products found'}
            {q && (
              <>
                {' '}
                for “<span className="font-semibold text-s-strong">{q}</span>”
              </>
            )}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                navigate(basePath + qs({ q: draft.trim() }), { scrollToTop: false });
              }}
              className="flex gap-2"
            >
              <label htmlFor="catalog-q" className="sr-only">
                Search {category ? category.name : 'products'}
              </label>
              <input
                id="catalog-q"
                type="search"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="SKU or product name"
                className="site-input !min-h-11 sm:w-64"
              />
              <button type="submit" className="site-btn site-btn-dark !min-h-11 !px-3.5" aria-label="Search">
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <div>
              <label htmlFor="orderby" className="sr-only">
                Sort products
              </label>
              {/* FM-04: auto-submits on change */}
              <select
                id="orderby"
                value={sort}
                onChange={(e) => navigate(basePath + qs({ orderby: e.target.value === 'default' ? '' : e.target.value }), { scrollToTop: false })}
                className="site-input !min-h-11 sm:w-52"
              >
                {Object.entries(SORTS).map(([k, s]) => (
                  <option key={k} value={k}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {slice.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {slice.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="border border-dashed border-s-line-strong px-6 py-16 text-center">
          <p className="font-display text-lg font-bold text-s-strong">No products match “{q}”.</p>
          <p className="mt-2 text-s-muted">Check the SKU, try fewer words, or ask us for it directly.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={basePath} className="site-btn site-btn-outline">
              Clear search
            </a>
            <a href="/contact/" className="site-btn site-btn-dark">
              Ask our team
            </a>
          </div>
        </div>
      )}

      <Pagination page={current} pages={pages} href={pageHref} />
    </div>
  );
};

const CategoryNav: React.FC<{ active: string | null }> = ({ active }) => (
  <nav aria-label="Product categories" className="-mx-1 mb-8 overflow-x-auto lg:overflow-visible">
    <ul className="flex gap-2 px-1 pb-1 lg:flex-wrap">
      <li>
        <a href="/shop/" aria-current={active === null ? 'page' : undefined} className={chipCls(active === null)}>
          All products
        </a>
      </li>
      {CATEGORIES.map((c) => (
        <li key={c.slug}>
          <a href={`/product-category/${c.slug}/`} aria-current={active === c.slug ? 'page' : undefined} className={chipCls(active === c.slug)}>
            {c.name}
            <span className={`text-xs ${active === c.slug ? 'text-white/70' : 'text-s-muted'}`}>{c.count}</span>
          </a>
        </li>
      ))}
    </ul>
  </nav>
);

// ── /shop/ and /product-category/<slug>/ ───────────────────────────────────
export const ShopPage: React.FC<{ categorySlug: string | null; page: number }> = ({ categorySlug, page }) => {
  const category = categorySlug ? CATEGORIES.find((c) => c.slug === categorySlug) ?? null : null;
  const title = category ? `${category.name} Archives - RedFort Tech` : 'Shop - RedFort Tech';
  useSeo({
    title: page > 1 ? `${title.replace(' - RedFort Tech', '')} - Page ${page} - RedFort Tech` : title,
    description: category
      ? `${category.count} ${category.name.toLowerCase()} products available from RedFort Technologies. Add items to a quote request and our team will reply with pricing.`
      : 'Browse 1,990 office supplies, furniture, accessories, medical, home & kitchen and food products from RedFort Technologies, a GSA MAS contract holder.',
  });

  if (categorySlug && !category) return <NotFoundPage />;

  const base = category ? `/product-category/${category.slug}/` : '/shop/';
  return (
    <>
      <PageHeader
        crumbs={category ? [{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop/' }, { label: category.name }] : [{ label: 'Home', href: '/' }, { label: 'Shop' }]}
        title={category ? category.name : 'Shop'}
        intro="Prices are provided on request. Add products to your quote and our team will reply with pricing and availability."
      />
      <section className="site-light relative py-16 md:py-20">
        <Edge color="white" />
        <div className="site-container">
          <CategoryNav active={category?.slug ?? null} />
          <ProductListing category={category} page={page} perPage={12} basePath={base} />
        </div>
      </section>
    </>
  );
};

// ── /our-products/ ─────────────────────────────────────────────────────────
export const OurProductsPage: React.FC<{ page: number }> = ({ page }) => {
  useSeo({
    title: 'Tech Products | Medical Supplies | RedFort Technologies',
    description:
      'RedFort Technologies provides top-quality tech products and medical supplies, delivering innovative solutions for healthcare and technology sectors.',
  });
  return (
    <>
      <PageHero
        slides={['2020/04/107032274-1647540069295-gettyimages-1084167640-2018_10_13-n1_office_0312.webp']}
        lines={['Our', 'Products']}
        eyebrow="1,990 products · 6 categories"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Our Products' }]}
        actions={
          <>
            <a href="/shop/" className="site-btn site-btn-primary">
              Shop all products <Arrow />
            </a>
            <a href="/request-quote/" className="site-btn site-btn-outline">
              Request a quote
            </a>
          </>
        }
      />

      <section className="site-light relative py-24 lg:py-32" aria-labelledby="featured-categories">
        <Edge color="white" />
        <div className="site-container">
          <SectionHeader eyebrow="Catalog" title="Featured Categories" id="featured-categories" />
          <ul data-stagger="" className="mt-14 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:gap-x-8">
            {CATEGORIES.map((c) => (
              <li key={c.slug} className="group relative">
                <div className="site-media site-media-zoom aspect-[4/3] border border-s-line !bg-white">
                  <img src={media(c.image)} alt="" loading="lazy" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-s-strong sm:text-xl">
                    <a href={`/product-category/${c.slug}/`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-site-red">
                      {c.name}
                    </a>
                  </h3>
                  <p className="shrink-0 text-sm text-s-muted">{c.count} items</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="site-paper relative py-24 lg:py-32" aria-labelledby="all-products">
        <Edge color="paper" flip />
        <div className="site-container">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <SectionHeader eyebrow="Product review of our store" title="All Products" id="all-products" />
            <a href="/shop/" className="site-btn site-btn-dark">
              Shop all products <Arrow />
            </a>
          </div>
          <ProductListing category={null} page={page} perPage={8} basePath="/our-products/" />
        </div>
      </section>

      <section className="site-dark relative py-24 lg:py-32" aria-labelledby="new-arrival">
        <Edge color="dark" />
        <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p data-fade="" className="site-eyebrow mb-5">
              New Arrival
            </p>
            <h2 id="new-arrival" data-split="" className="site-title">
              Beautiful modern furniture
            </h2>
            {/* Source button pointed to "#"; goes to the furniture category. */}
            <a data-fade="0.2" href="/product-category/office-furnitures/" className="site-btn site-btn-primary mt-10">
              Get yours! <Arrow />
            </a>
          </div>
          <RevealImage src="2024/07/single_product_10_1.jpg" alt="" ratio="aspect-[4/3]" />
        </div>
      </section>
    </>
  );
};

// ── /product/<slug>/ ───────────────────────────────────────────────────────
const QtyInput: React.FC<{ value: number; onChange: (n: number) => void; id: string; label: string }> = ({ value, onChange, id, label }) => (
  <div className="inline-flex overflow-hidden border border-s-line-strong">
    <button type="button" onClick={() => onChange(Math.max(1, value - 1))} className="flex h-12 w-11 items-center justify-center text-s-strong hover:bg-s-surface" aria-label="Decrease quantity">
      <Minus className="h-4 w-4" aria-hidden="true" />
    </button>
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={1}
      max={9999}
      value={value}
      onChange={(e) => onChange(Math.max(1, Math.min(9999, Number(e.target.value) || 1)))}
      className="h-12 w-16 border-x border-s-line-strong bg-transparent text-center font-semibold text-s-strong [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
    />
    <button type="button" onClick={() => onChange(Math.min(9999, value + 1))} className="flex h-12 w-11 items-center justify-center text-s-strong hover:bg-s-surface" aria-label="Increase quantity">
      <Plus className="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
);

export const ProductPage: React.FC<{ slug: string }> = ({ slug }) => {
  const products = useProducts();
  const product = products?.find((p) => p.slug === slug);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const quoteItems = useQuote();
  const inQuote = quoteItems.find((i) => i.slug === slug);

  useEffect(() => {
    setQty(1);
    setAdded(false);
  }, [slug]);

  useSeo({
    title: product ? `${product.sku} - RedFort Tech` : 'Product - RedFort Tech',
    description: product ? `${product.name}${product.name !== product.sku ? ` (SKU ${product.sku})` : ''}. Request a quote from RedFort Technologies.` : '',
    image: product?.image ? media(product.image) : undefined,
  });

  if (!products) {
    return (
      <div className="site-light py-16">
        <div className="site-container">
          <ProductGridSkeleton count={4} />
        </div>
      </div>
    );
  }
  if (!product) return <NotFoundPage />;

  const related = products.filter((p) => p.category?.slug === product.category?.slug && p.slug !== product.slug).slice(0, 4);

  return (
    <>
      <div className="border-b border-s-line bg-site-paper py-5 text-s-fg">
        <div className="site-container">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Shop', href: '/shop/' },
              ...(product.category ? [{ label: product.category.name, href: `/product-category/${product.category.slug}/` }] : []),
              { label: product.sku },
            ]}
          />
        </div>
      </div>
      <section className="site-light py-12 md:py-20">
        <div className="site-container grid gap-10 md:grid-cols-2 lg:gap-16">
          <div className="flex aspect-square items-center justify-center border border-s-line bg-white p-8">
            <ProductImage src={product.image} alt={product.name} className="h-full w-full" eager />
          </div>
          <div className="md:py-4">
            {product.category && (
              <a href={`/product-category/${product.category.slug}/`} className="site-eyebrow hover:underline">
                {product.category.name}
              </a>
            )}
            {/* Defect 7: readable name as H1, SKU shown as a field. */}
            <h1 className="mt-4 font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-s-strong md:text-4xl">{product.name}</h1>
            <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 border-y border-s-line py-5 text-[0.9375rem]">
              <dt className="font-semibold text-s-strong">SKU</dt>
              <dd className="font-mono text-s-strong">{product.sku}</dd>
              <dt className="font-semibold text-s-strong">Price</dt>
              <dd>On request — add to your quote</dd>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <QtyInput id="qty" label={`Quantity of ${product.sku}`} value={qty} onChange={setQty} />
              <button
                type="button"
                className="site-btn site-btn-primary"
                onClick={() => {
                  quote.add({ slug: product.slug, sku: product.sku, name: product.name }, qty);
                  setAdded(true);
                }}
              >
                Add to quote
              </button>
              <WishButton product={product} variant="full" />
            </div>
            <div aria-live="polite" className="mt-4 min-h-6">
              {added && inQuote && (
                <p className="flex flex-wrap items-center gap-2 text-[0.9375rem] text-green-800">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {inQuote.qty} in your quote.
                  <a href="/request-quote/" className="font-semibold text-s-strong underline underline-offset-2">
                    View quote request
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="site-paper relative py-20 lg:py-24" aria-labelledby="related">
          <Edge color="paper" />
          <div className="site-container">
            <h2 id="related" className="site-subtitle">
              More in {product.category?.name}
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:gap-5">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
};
