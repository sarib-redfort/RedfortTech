import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { ABOUT, CONTACT, HOME, IT_INFRA, SERVICES } from '../content';
import { POSTS, useProducts } from '../data';
import { useSeo } from '../seo';
import { ProductCard, ProductGridSkeleton } from '../ui';

/** Static pages, indexed by title + their copy. */
const PAGES: { title: string; href: string; text: string }[] = [
  { title: 'Home', href: '/', text: [HOME.whoWeAre, HOME.whatWeDo, ...HOME.cards.map((c) => c.title + ' ' + c.text)].join(' ') },
  { title: 'About us', href: '/about-us/', text: [ABOUT.heroTitle, ...ABOUT.story, ...ABOUT.mission, ABOUT.vision].join(' ') },
  ...Object.values(SERVICES).map((s) => ({
    title: s.heroLines.join(' '),
    href: `/${s.slug}/`,
    text: [s.introHeading, s.intro, s.sectionHeading, ...s.cards.map((c) => c.title + ' ' + c.text), s.body, s.passion].join(' '),
  })),
  { title: 'IT Infra & Office Supplies', href: '/it-infra-office-supplies/', text: [IT_INFRA.intro, IT_INFRA.waiting, IT_INFRA.gsa, 'GSA MAS'].join(' ') },
  { title: 'Contact', href: '/contact/', text: CONTACT.intro + ' address phone email fax' },
  { title: 'Request a Quote', href: '/request-quote/', text: 'quote pricing order request' },
].map((p) => ({ ...p, text: p.text.replace(/<[^>]+>/g, ' ') }));

const tokenize = (q: string) => q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
const hits = (hay: string, terms: string[]) => terms.every((t) => hay.toLowerCase().includes(t));

/** WordPress-style site search at /?s= (FM-01). */
export const SearchPage: React.FC = () => {
  const { search, navigate } = useRouter();
  const q = new URLSearchParams(search).get('s') ?? '';
  const [draft, setDraft] = useState(q);
  useEffect(() => setDraft(q), [q]);
  const terms = tokenize(q);
  const products = useProducts();

  useSeo({ title: `You searched for ${q} - RedFort Tech`, description: '', noindex: true });

  const pages = useMemo(() => (terms.length ? PAGES.filter((p) => hits(p.title + ' ' + p.text, terms)) : []), [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const posts = useMemo(() => (terms.length ? POSTS.filter((p) => hits(p.title + ' ' + p.excerpt, terms)) : []), [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const prods = useMemo(
    () => (terms.length && products ? products.filter((p) => hits(`${p.sku} ${p.name} ${p.category?.name ?? ''}`, terms)) : []),
    [q, products] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const total = pages.length + posts.length + prods.length;

  return (
    <>
      <div className="bg-site-header py-12 text-white md:py-16">
        <div className="site-container">
          <h1 className="font-mont text-3xl font-bold uppercase tracking-wide !text-white md:text-4xl">
            {q ? (
              <>
                Search results for “<span className="text-site-red">{q}</span>”
              </>
            ) : (
              'Search'
            )}
          </h1>
          <form
            role="search"
            className="mt-6 flex max-w-xl"
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.trim()) navigate(`/?s=${encodeURIComponent(draft.trim())}`);
            }}
          >
            <label htmlFor="sp-q" className="sr-only">
              Search
            </label>
            <input id="sp-q" name="s" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} className="site-input" />
            <button type="submit" className="site-btn site-btn-red !min-h-[2.875rem]">
              Search
            </button>
          </form>
        </div>
      </div>

      <section className="py-12 md:py-16">
        <div className="site-container">
          {!terms.length ? (
            <p>Enter at least one word of two or more characters.</p>
          ) : (
            <>
              <p aria-live="polite" className="text-site-muted">
                {products ? `${total} result${total === 1 ? '' : 's'}` : 'Searching…'}
              </p>

              {pages.length + posts.length > 0 && (
                <div className="mt-8">
                  <h2 className="font-mont text-lg font-bold uppercase tracking-wide">Pages &amp; articles</h2>
                  <ul className="mt-4 divide-y divide-site-line border-y border-site-line">
                    {[...pages.map((p) => ({ key: p.href, href: p.href, title: p.title, kind: 'Page', text: '' })), ...posts.map((p) => ({ key: p.slug, href: `/${p.slug}/`, title: p.title, kind: 'Article', text: p.excerpt }))].map((r) => (
                      <li key={r.key} className="py-4">
                        <p className="font-mont text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-site-muted">{r.kind}</p>
                        <a href={r.href} className="font-mont font-bold text-site-ink hover:text-site-red">
                          {r.title}
                        </a>
                        {r.text && <p className="mt-1 line-clamp-2 text-sm text-site-muted">{r.text}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-12">
                <h2 className="font-mont text-lg font-bold uppercase tracking-wide">Products {products && `(${prods.length})`}</h2>
                {!products ? (
                  <div className="mt-6">
                    <ProductGridSkeleton count={4} />
                  </div>
                ) : prods.length ? (
                  <>
                    <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                      {prods.slice(0, 24).map((p) => (
                        <li key={p.slug}>
                          <ProductCard product={p} />
                        </li>
                      ))}
                    </ul>
                    {prods.length > 24 && (
                      <a href={`/shop/?q=${encodeURIComponent(q)}`} className="site-btn mt-8">
                        See all {prods.length} matching products
                      </a>
                    )}
                  </>
                ) : (
                  <p className="mt-4 text-site-muted">No products match.</p>
                )}
              </div>

              {products && total === 0 && (
                <p className="mt-10">
                  Nothing found. Try a SKU, a product type (e.g. “chair”), or{' '}
                  <a href="/contact/" className="font-semibold text-site-ink underline">
                    ask our team
                  </a>
                  .
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
};
