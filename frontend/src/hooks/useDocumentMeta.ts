import { useEffect } from 'react';

/** Creates the tag on first use, then updates it in place. */
const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
  if (!content) return;
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const setCanonical = (href: string) => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
};

interface DocumentMeta {
  /** Page-specific title; combined with the site name. */
  title?: string;
  description?: string;
  /** Site name, from CMS settings. */
  siteName?: string;
  image?: string;
}

/**
 * Keeps the document title and social/meta tags in step with the current route.
 *
 * The app is a single-page client-rendered site, so without this every route
 * shares one static title. Values come from the CMS (page records and site
 * settings) rather than being hardcoded here.
 */
export const useDocumentMeta = ({ title, description, siteName, image }: DocumentMeta) => {
  useEffect(() => {
    const name = siteName || 'RedFort Technologies';

    // A CMS-authored SEO title often already contains the company name, so the
    // suffix is only appended when it is not there already.
    const alreadyBranded =
      !!title && name.length > 0 && title.toLowerCase().includes(name.toLowerCase());
    const fullTitle = !title ? name : alreadyBranded ? title : `${title} | ${name}`;

    document.title = fullTitle;

    setMetaTag('name', 'description', description || '');
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description || '');
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', name);
    setMetaTag('property', 'og:url', window.location.href);
    setMetaTag('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description || '');
    if (image) {
      setMetaTag('property', 'og:image', image);
      setMetaTag('name', 'twitter:image', image);
    }

    setCanonical(window.location.origin + window.location.pathname);
  }, [title, description, siteName, image]);
};
