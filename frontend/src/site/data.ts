/**
 * Content scraped from redforttech.com (WP REST API, 19 Nov 2026) and stored as
 * static JSON. The large files are split into their own chunks and only loaded
 * on the routes that need them.
 */
import { useEffect, useState } from 'react';
import catalog from '../data/site/catalog.json';
import postsIndex from '../data/site/posts-index.json';

export interface ProductCategory {
  slug: string;
  name: string;
  count: number;
  image: string;
}

export interface Product {
  slug: string;
  sku: string;
  /** Human-readable name from the WooCommerce description; falls back to the SKU. */
  name: string;
  category: ProductCategory | null;
  thumb: string;
  image: string;
}

export interface PostSummary {
  slug: string;
  title: string;
  date: string;
  modified: string;
  excerpt: string;
  image: string;
  categories: string[];
  /** false = published as a page on the source; reachable by URL but not listed on /blog/. */
  listed: boolean;
  words: number;
}

export const CATEGORIES: ProductCategory[] = [...catalog.categories].sort((a, b) =>
  // Same order as the source's category tiles.
  ['office-supplies', 'office-furnitures', 'office-accessories', 'medical', 'home-kitchen', 'general-eatables'].indexOf(a.slug) -
  ['office-supplies', 'office-furnitures', 'office-accessories', 'medical', 'home-kitchen', 'general-eatables'].indexOf(b.slug)
);

export const POSTS: PostSummary[] = postsIndex.posts as PostSummary[];
export const LISTED_POSTS = POSTS.filter((p) => p.listed);
export const POST_CATEGORIES: Record<string, string> = postsIndex.categories;

export const findPost = (slug: string) => POSTS.find((p) => p.slug === slug);

// ── Products ───────────────────────────────────────────────────────────────
type ProductTuple = [string, string, string, number, string, string];

let productsCache: Product[] | null = null;
let productsPromise: Promise<Product[]> | null = null;

export const loadProducts = (): Promise<Product[]> => {
  if (productsCache) return Promise.resolve(productsCache);
  if (!productsPromise) {
    productsPromise = import('../data/site/products.json').then((m) => {
      const rows = m.default as unknown as ProductTuple[];
      const bySourceIndex = catalog.categories;
      productsCache = rows.map(([slug, sku, name, cat, thumb, image]) => {
        const c = cat >= 0 ? bySourceIndex[cat] : undefined;
        return {
          slug,
          sku,
          name: name || sku,
          category: c ? CATEGORIES.find((x) => x.slug === c.slug) ?? null : null,
          thumb,
          image,
        };
      });
      return productsCache;
    });
  }
  return productsPromise;
};

/** Products, or `null` while the catalogue chunk is loading. */
export const useProducts = (): Product[] | null => {
  const [products, setProducts] = useState<Product[] | null>(productsCache);
  useEffect(() => {
    if (productsCache) return;
    let alive = true;
    loadProducts().then((p) => alive && setProducts(p));
    return () => {
      alive = false;
    };
  }, []);
  return products;
};

// ── Post bodies ──────────────────────────────────────────────────────────────
let contentCache: Record<string, string> | null = null;

export const usePostContent = (slug: string): string | null => {
  const [html, setHtml] = useState<string | null>(contentCache ? contentCache[slug] ?? '' : null);
  useEffect(() => {
    let alive = true;
    if (contentCache) {
      setHtml(contentCache[slug] ?? '');
      return;
    }
    import('../data/site/posts-content.json').then((m) => {
      contentCache = m.default as Record<string, string>;
      if (alive) setHtml(contentCache[slug] ?? '');
    });
    return () => {
      alive = false;
    };
  }, [slug]);
  return html;
};
