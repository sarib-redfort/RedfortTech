import React, { useEffect, useMemo, useState } from 'react';
import { Check, Minus, Plus, Search } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { media } from '../config';
import { CATEGORIES, Product, ProductCategory, useProducts } from '../data';
import { quote, useQuote } from '../lists';
import { useSeo } from '../seo';
import { BG, Breadcrumbs, Divider, PageHero, Pagination, ProductCard, ProductGridSkeleton, ProductImage, WishButton } from '../ui';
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
        <div className="mb-8 flex flex-col gap-4 border-b border-site-line pb-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="text-site-muted" aria-live="polite">
            {filtered.length ? `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${filtered.length.toLocaleString()} results` : 'No products found'}
            {q && (
              <>
                {' '}
                for “<span className="font-semibold text-site-ink">{q}</span>”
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
              className="flex"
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
              <button type="submit" className="flex min-h-11 w-11 items-center justify-center bg-site-ink text-white hover:bg-black" aria-label="Search">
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
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {slice.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="border border-dashed border-site-line px-6 py-16 text-center">
          <p className="font-mont text-lg font-bold text-site-ink">No products match “{q}”.</p>
          <p className="mt-2 text-site-muted">Check the SKU, try fewer words, or ask us for it directly.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={basePath} className="site-btn">
              Clear search
            </a>
            <a href="/contact/" className="site-btn site-btn-solid">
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
        <a
          href="/shop/"
          aria-current={active === null ? 'page' : undefined}
          className={`inline-flex min-h-10 items-center whitespace-nowrap border px-4 font-mont text-xs font-semibold uppercase tracking-wider ${
            active === null ? 'border-site-ink bg-site-ink text-white' : 'border-site-line text-site-ink hover:border-site-ink'
          }`}
        >
          All products
        </a>
      </li>
      {CATEGORIES.map((c) => (
        <li key={c.slug}>
          <a
            href={`/product-category/${c.slug}/`}
            aria-current={active === c.slug ? 'page' : undefined}
            className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap border px-4 font-mont text-xs font-semibold uppercase tracking-wider ${
              active === c.slug ? 'border-site-ink bg-site-ink text-white' : 'border-site-line text-site-ink hover:border-site-ink'
            }`}
          >
            {c.name}
            <span className={active === c.slug ? 'text-white/70' : 'text-site-muted'}>{c.count}</span>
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
      <div className="bg-site-header py-12 text-white md:py-16">
        <div className="site-container">
          <Breadcrumbs
            items={category ? [{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop/' }, { label: category.name }] : [{ label: 'Home', href: '/' }, { label: 'Shop' }]}
          />
          <h1 className="mt-4 font-mont text-4xl font-bold uppercase tracking-wide !text-white md:text-5xl">{category ? category.name : 'Shop'}</h1>
          <p className="mt-3 max-w-2xl text-white/80">
            Prices are provided on request. Add products to your quote and our team will reply with pricing and availability.
          </p>
        </div>
      </div>
      <Divider from={BG.dark} to={BG.white} variant="angle" />
      <section className="py-12 md:py-16">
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
        variant="split"
        slides={['2020/04/107032274-1647540069295-gettyimages-1084167640-2018_10_13-n1_office_0312.webp']}
        lines={['Our', 'Products']}
        overlay={0.65}
        eyebrow="1,990 products · 6 categories"
        actions={
          <a href="/shop/" className="site-btn site-btn-red">
            Shop all products
          </a>
        }
        waveTo={BG.white}
      />

      <section className="py-16 md:py-20" aria-labelledby="featured-categories">
        <div className="site-container">
          <h2 id="featured-categories" className="site-h2 text-center">
            Featured Categories
          </h2>
          <span className="site-rule mx-auto mt-5" aria-hidden="true" />
          <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
            {CATEGORIES.map((c) => (
              <li key={c.slug} className="group relative overflow-hidden border border-site-line bg-white">
                <img src={media(c.image)} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-x-3 bottom-3 bg-white/95 px-3 py-3 text-center shadow sm:inset-x-6 sm:bottom-6">
                  <h3 className="font-mont text-xs font-bold uppercase tracking-[0.1em] text-site-ink sm:text-sm">
                    <a href={`/product-category/${c.slug}/`} className="after:absolute after:inset-0 after:content-['']">
                      {c.name}
                    </a>
                  </h3>
                  <p className="text-sm text-site-muted">{c.count} items</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Divider from={BG.white} to={BG.gray} variant="wave" flip />
      <section className="bg-site-gray py-16 md:py-20" aria-labelledby="all-products">
        <div className="site-container">
          <p className="site-eyebrow text-center">Product review of our store</p>
          <h2 id="all-products" className="site-h2 mt-3 text-center">
            All Products
          </h2>
          <span className="site-rule mx-auto mb-12 mt-5" aria-hidden="true" />
          <ProductListing category={null} page={page} perPage={8} basePath="/our-products/" />
        </div>
      </section>

      <Divider from={BG.gray} to={BG.dark} variant="angle" />
      <section className="relative isolate overflow-hidden bg-site-header py-20 text-center text-white md:py-28" aria-labelledby="new-arrival">
        <img src={media('2024/07/single_product_10_1.jpg')} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" />
        <div className="site-container">
          <p className="font-mont text-lg font-semibold">New Arrival</p>
          <h2 id="new-arrival" className="site-h2 mt-3 !text-site-red">
            Beautiful modern furniture
          </h2>
          {/* Source button pointed to "#"; now goes to the furniture category. */}
          <a href="/product-category/office-furnitures/" className="site-btn site-btn-red mt-8">
            Get yours!
          </a>
        </div>
      </section>
      <Divider from={BG.dark} to={BG.gray} variant="wave" flip line={false} />
    </>
  );
};

// ── /product/<slug>/ ───────────────────────────────────────────────────────
const QtyInput: React.FC<{ value: number; onChange: (n: number) => void; id: string; label: string }> = ({ value, onChange, id, label }) => (
  <div className="inline-flex border border-site-line">
    <button type="button" onClick={() => onChange(Math.max(1, value - 1))} className="flex h-12 w-11 items-center justify-center hover:bg-site-gray" aria-label="Decrease quantity">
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
      className="h-12 w-16 border-x border-site-line text-center font-semibold text-site-ink [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
    />
    <button type="button" onClick={() => onChange(Math.min(9999, value + 1))} className="flex h-12 w-11 items-center justify-center hover:bg-site-gray" aria-label="Increase quantity">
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
      <div className="site-container py-16">
        <ProductGridSkeleton count={4} />
      </div>
    );
  }
  if (!product) return <NotFoundPage />;

  const related = products.filter((p) => p.category?.slug === product.category?.slug && p.slug !== product.slug).slice(0, 4);

  return (
    <>
      <div className="border-b border-site-line bg-site-gray py-4">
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
      <section className="py-12 md:py-16">
        <div className="site-container grid gap-10 md:grid-cols-2 lg:gap-16">
          <div className="flex aspect-square items-center justify-center border border-site-line bg-white p-6">
            <ProductImage src={product.image} alt={product.name} className="h-full w-full" eager />
          </div>
          <div>
            {product.category && (
              <a
                href={`/product-category/${product.category.slug}/`}
                className="font-mont text-xs font-semibold uppercase tracking-[0.14em] text-[#b01316] hover:underline"
              >
                {product.category.name}
              </a>
            )}
            {/* Defect 7: readable name as H1, SKU shown as a field. */}
            <h1 className="mt-3 font-mont text-2xl font-bold leading-snug !text-site-ink md:text-3xl">{product.name}</h1>
            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-site-line py-4 text-[0.9375rem]">
              <dt className="font-semibold text-site-ink">SKU</dt>
              <dd className="font-mono">{product.sku}</dd>
              <dt className="font-semibold text-site-ink">Price</dt>
              <dd>On request — add to your quote</dd>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <QtyInput id="qty" label={`Quantity of ${product.sku}`} value={qty} onChange={setQty} />
              <button
                type="button"
                className="site-btn site-btn-solid !min-h-12"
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
                  <a href="/request-quote/" className="font-semibold text-site-ink underline underline-offset-2">
                    View quote request
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-site-line bg-site-gray py-14" aria-labelledby="related">
          <div className="site-container">
            <h2 id="related" className="font-mont text-xl font-bold uppercase tracking-wide">
              More in {product.category?.name}
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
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
