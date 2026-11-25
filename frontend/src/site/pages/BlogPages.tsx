import React, { useState } from 'react';
import { Link2, Mail } from 'lucide-react';
import { COMPANY, SITE_URL, formatDate, media } from '../config';
import { LISTED_POSTS, POST_CATEGORIES, PostSummary, usePostContent } from '../data';
import { useSeo } from '../seo';
import { Arrow, CtaBand, Edge, PageHeader, Pagination } from '../ui';
import { chipCls } from './CatalogPages';
import { PostCard } from './HomePage';
import { NotFoundPage } from './NotFoundPage';

const PER_PAGE = 8;

// ── /blog/ and /category/<slug>/ ───────────────────────────────────────────
export const BlogPage: React.FC<{ page: number; category: string | null }> = ({ page, category }) => {
  const catName = category ? POST_CATEGORIES[category] : null;
  const list = category ? LISTED_POSTS.filter((p) => p.categories.includes(category)) : LISTED_POSTS;
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const base = category ? `/category/${category}/` : '/blog/';

  useSeo({
    title: catName ? `${catName} Archives - RedFort Tech` : page > 1 ? `News & Blog - Page ${page} - RedFort Tech` : 'News & Blog - RedFort Tech',
    // Defect 15: the source blog had no meta description.
    description: catName
      ? `RedFort Tech articles on ${catName.toLowerCase()}.`
      : 'News, partner announcements and articles on cybersecurity, federal IT, cloud and workforce from RedFort Tech.',
  });

  if ((category && !catName) || page > pages) return <NotFoundPage />;
  const slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <PageHeader
        eyebrow="RedFort Tech"
        title={catName ?? 'News & Blog'}
        crumbs={catName ? [{ label: 'Home', href: '/' }, { label: 'News & Blog', href: '/blog/' }, { label: catName }] : [{ label: 'Home', href: '/' }, { label: 'News & Blog' }]}
      />
      <section className="site-light relative py-16 md:py-20">
        <Edge color="white" />
        <div className="site-container">
          <nav aria-label="Article categories" className="-mx-1 mb-10 overflow-x-auto">
            <ul className="flex gap-2 px-1 pb-1">
              {[['', 'All articles'] as const, ...Object.entries(POST_CATEGORIES)].map(([slug, name]) => {
                const active = (category ?? '') === slug;
                return (
                  <li key={slug || 'all'}>
                    <a href={slug ? `/category/${slug}/` : '/blog/'} aria-current={active ? 'page' : undefined} className={chipCls(active)}>
                      {name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-4">
            {slice.map((p) => (
              <PostCard key={p.slug} post={p} headingLevel="h2" />
            ))}
          </div>
          <Pagination page={page} pages={pages} href={(n) => (n === 1 ? base : `${base}page/${n}/`)} />
        </div>
      </section>
    </>
  );
};

// ── Single article ─────────────────────────────────────────────────────────
const ShareBar: React.FC<{ url: string; title: string }> = ({ url, title }) => {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const btn = 'flex h-10 items-center gap-2 border border-s-line-strong px-4 text-sm font-semibold text-s-strong transition-colors hover:border-s-strong';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold uppercase tracking-[0.16em] text-s-muted">Share</span>
      <a className={btn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer">
        LinkedIn<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">
        Facebook<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a className={btn} href={`https://x.com/intent/post?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer">
        X<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a className={btn} href={`mailto:?subject=${t}&body=${u}`}>
        <Mail className="h-4 w-4" aria-hidden="true" /> Email
      </a>
      <button
        type="button"
        className={btn}
        onClick={() => {
          navigator.clipboard?.writeText(url).then(
            () => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            },
            () => undefined
          );
        }}
      >
        <Link2 className="h-4 w-4" aria-hidden="true" />
        <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
      </button>
    </div>
  );
};

export const PostPage: React.FC<{ post: PostSummary }> = ({ post }) => {
  const html = usePostContent(post.slug);
  const url = `${SITE_URL}/${post.slug}/`;
  const minutes = Math.max(1, Math.round(post.words / 220));
  const idx = LISTED_POSTS.findIndex((p) => p.slug === post.slug);
  const newer = idx > 0 ? LISTED_POSTS[idx - 1] : null;
  const older = idx >= 0 && idx < LISTED_POSTS.length - 1 ? LISTED_POSTS[idx + 1] : null;
  const related = LISTED_POSTS.filter((p) => p.slug !== post.slug && p.categories.some((c) => post.categories.includes(c))).slice(0, 3);

  useSeo({
    title: `${post.title} - RedFort Tech`,
    description: post.excerpt || post.title,
    image: post.image ? media(post.image) : undefined,
    type: 'article',
  });

  return (
    <>
      <PageHeader
        narrow
        crumbs={[{ label: 'Home', href: '/' }, { label: 'News & Blog', href: '/blog/' }, { label: post.title }]}
        title={post.title}
        intro={
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-s-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
            {post.categories.map((c) => (
              <React.Fragment key={c}>
                <span aria-hidden="true">·</span>
                <a href={`/category/${c}/`} className="font-semibold text-white underline decoration-site-red decoration-2 underline-offset-4 hover:decoration-white">
                  {POST_CATEGORIES[c] ?? c}
                </a>
              </React.Fragment>
            ))}
          </p>
        }
      />

      <article className="site-light relative py-16 md:py-20">
        <Edge color="white" />
        <div className="site-container max-w-3xl">
          {post.image && <img src={media(post.image)} alt="" className="mb-10 w-full border border-s-line" />}
          {html === null ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading article">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-4 animate-pulse rounded bg-s-surface" style={{ width: `${90 - (i % 3) * 12}%` }} />
              ))}
            </div>
          ) : (
            <div className="site-prose" dangerouslySetInnerHTML={{ __html: html }} />
          )}
          <div className="mt-12 border-t border-s-line pt-6">
            <ShareBar url={url} title={post.title} />
          </div>

          {(newer || older) && (
            <nav aria-label="More articles" className="mt-10 grid gap-4 sm:grid-cols-2">
              {older ? (
                <a href={`/${older.slug}/`} className="border-t-2 border-site-black p-5 pl-0 transition-colors hover:border-site-red">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-s-muted">← Previous</span>
                  <span className="mt-2 block font-display font-bold leading-snug text-s-strong">{older.title}</span>
                </a>
              ) : (
                <span />
              )}
              {newer && (
                <a href={`/${newer.slug}/`} className="border-t-2 border-site-black p-5 pr-0 text-right transition-colors hover:border-site-red">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-s-muted">Next →</span>
                  <span className="mt-2 block font-display font-bold leading-snug text-s-strong">{newer.title}</span>
                </a>
              )}
            </nav>
          )}
        </div>
      </article>

      <CtaBand
        id="post-cta"
        title="Need help with your agency’s IT, security or staffing?"
        actions={
          <>
            <a href="/contact/" className="site-btn site-btn-light">
              Contact RedFort Tech <Arrow />
            </a>
            <a href={COMPANY.phoneHref} className="site-btn site-btn-outline !border-white !text-white hover:!text-site-red">
              Call {COMPANY.phone}
            </a>
          </>
        }
      />

      {related.length > 0 && (
        <section className="site-paper relative py-20 md:py-28" aria-labelledby="related-posts">
          <Edge color="paper" flip />
          <div className="site-container">
            <h2 id="related-posts" className="site-subtitle">
              Related articles
            </h2>
            <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
