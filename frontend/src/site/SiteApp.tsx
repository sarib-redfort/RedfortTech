import React, { useEffect } from 'react';
import { useRouter } from '../context/RouterContext';
import { normalizePath } from './config';
import { SERVICES } from './content';
import { findPost } from './data';
import { Footer } from './Footer';
import { Header } from './Header';
import { AboutPage } from './pages/AboutPage';
import { BlogPage, PostPage } from './pages/BlogPages';
import { OurProductsPage, ProductPage, ShopPage } from './pages/CatalogPages';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ItInfraPage } from './pages/ItInfraPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Preloader } from './Preloader';
import { PageTransition } from './PageTransition';
import { RequestQuotePage, WishlistPage } from './pages/QuotePages';
import { SearchPage } from './pages/SearchPage';
import { ServicePage } from './pages/ServicePage';
import { startTrackers, trackPageview } from './trackers';
import { usePageMotion, useSmoothScroll } from './motion';
import { BackToTop, MicroInteractions, ScrollProgress } from './interactions';

/** Old WooCommerce / WordPress URLs that now live elsewhere. */
const REDIRECTS: Record<string, string> = {
  '/cart': '/request-quote/',
  '/checkout': '/request-quote/',
  '/my-account': '/request-quote/',
  '/product-category/uncategorized': '/product-category/office-accessories/',
};

const Redirect: React.FC<{ to: string }> = ({ to }) => {
  const { navigate } = useRouter();
  useEffect(() => navigate(to, { replace: true }), [to, navigate]);
  return null;
};

/** Splits `/shop/page/3` into `{ base: '/shop', page: 3 }`. */
const splitPage = (p: string) => {
  const m = p.match(/^(.*)\/page\/(\d+)$/);
  return m ? { base: m[1] || '/', page: Math.max(1, Number(m[2])) } : { base: p, page: 1 };
};

const Routes: React.FC = () => {
  const { currentPath, search } = useRouter();
  const path = normalizePath(currentPath);
  const { base, page } = splitPage(path);

  if (REDIRECTS[path]) return <Redirect to={REDIRECTS[path]} />;

  if (path === '/') return new URLSearchParams(search).has('s') ? <SearchPage /> : <HomePage />;
  if (path === '/about-us') return <AboutPage />;
  if (path === '/it-infra-office-supplies') return <ItInfraPage />;
  if (path === '/contact') return <ContactPage />;
  if (path === '/request-quote') return <RequestQuotePage />;
  if (path === '/wishlist') return <WishlistPage />;

  const service = SERVICES[path.slice(1)];
  if (service) return <ServicePage key={service.slug} page={service} />;

  if (base === '/our-products') return <OurProductsPage page={page} />;
  if (base === '/shop') return <ShopPage categorySlug={null} page={page} />;
  if (base === '/blog') return <BlogPage page={page} category={null} />;

  let m = base.match(/^\/product-category\/([^/]+)$/);
  if (m) {
    if (REDIRECTS[base]) return <Redirect to={REDIRECTS[base]} />;
    return <ShopPage key={m[1]} categorySlug={m[1]} page={page} />;
  }
  m = base.match(/^\/category\/([^/]+)$/);
  if (m) return <BlogPage key={m[1]} page={page} category={m[1]} />;
  m = path.match(/^\/product\/([^/]+)$/);
  if (m) return <ProductPage slug={m[1]} />;

  // Posts live at the root, like the source (/<post-slug>/).
  const post = findPost(path.slice(1));
  if (post) return <PostPage key={post.slug} post={post} />;

  // Includes the removed demo pages: /our-team/, /portfolio/, /404-page/ (defect 5).
  return <NotFoundPage />;
};

/**
 * Public site shell. Internal <a href="/…"> clicks anywhere in the page —
 * including article HTML from WordPress — are routed client-side here.
 */
export const SiteApp: React.FC = () => {
  const { currentPath, search, navigate } = useRouter();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('/') || href.startsWith('//')) return;
      // Files are served by the host, not the app.
      if (/\.(pdf|png|jpe?g|webp|gif|svg|xml|txt|zip|docx?)$/i.test(href.split(/[?#]/)[0])) return;
      e.preventDefault();
      navigate(href);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  useEffect(() => startTrackers(), []);
  useSmoothScroll();
  // Home and search share '/', so the search flag is part of the key.
  const routeKey = normalizePath(currentPath) + (new URLSearchParams(search).has('s') ? '?s' : '');
  usePageMotion(routeKey);
  useEffect(() => {
    // Let the page set its title first.
    const t = window.setTimeout(() => trackPageview(currentPath + search), 0);
    return () => window.clearTimeout(t);
  }, [currentPath, search]);

  return (
    <div className="site flex min-h-screen flex-col">
      {/* GC-01 */}
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only z-[100] rounded-md bg-white px-4 py-3 font-display text-sm font-bold text-site-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <Preloader />
      <PageTransition routeKey={routeKey} />
      <ScrollProgress routeKey={routeKey} />
      <MicroInteractions />
      <BackToTop routeKey={routeKey} />
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Routes />
      </main>
      <Footer />
    </div>
  );
};
