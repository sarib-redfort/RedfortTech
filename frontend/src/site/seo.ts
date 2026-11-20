import { useEffect } from 'react';
import { SITE_URL } from './config';

interface Seo {
  /** Full document title, used verbatim. */
  title: string;
  description?: string;
  image?: string;
  /** Pages that should not appear in search results (quote list, wishlist, 404, search). */
  noindex?: boolean;
  type?: 'website' | 'article';
}

const upsert = (selector: string, create: () => HTMLElement, set: (el: HTMLElement) => void) => {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  set(el);
};

const meta = (attr: 'name' | 'property', key: string, content: string) =>
  upsert(
    `meta[${attr}="${key}"]`,
    () => {
      const m = document.createElement('meta');
      m.setAttribute(attr, key);
      return m;
    },
    (el) => el.setAttribute('content', content)
  );

/** Title, description, canonical, robots and OG/Twitter tags for the current route. */
export const useSeo = ({ title, description = '', image, noindex, type = 'website' }: Seo) => {
  useEffect(() => {
    document.title = title;
    // Canonical always uses the production origin with a trailing slash, like the source.
    const path = window.location.pathname.endsWith('/') ? window.location.pathname : window.location.pathname + '/';
    const canonical = SITE_URL + path;

    meta('name', 'description', description);
    meta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    meta('property', 'og:locale', 'en_US');
    meta('property', 'og:type', type);
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:url', canonical);
    meta('property', 'og:site_name', 'RedFort Tech');
    meta('name', 'twitter:card', 'summary_large_image');
    meta('name', 'twitter:title', title);
    meta('name', 'twitter:description', description);
    if (image) {
      meta('property', 'og:image', image);
      meta('name', 'twitter:image', image);
    }
    upsert(
      'link[rel="canonical"]',
      () => {
        const l = document.createElement('link');
        l.setAttribute('rel', 'canonical');
        return l;
      },
      (el) => el.setAttribute('href', canonical)
    );
  }, [title, description, image, noindex, type]);
};
