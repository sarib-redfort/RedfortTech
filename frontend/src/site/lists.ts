/**
 * Quote list and wishlist, kept in localStorage so they survive reloads.
 * Replaces the source's WooCommerce cart (prices were PKR / mostly empty) and the
 * broken YITH Request-a-Quote shortcode (defects 3 and 4).
 */
import { useSyncExternalStore } from 'react';

export interface QuoteItem {
  slug: string;
  sku: string;
  name: string;
  qty: number;
}

export interface WishItem {
  slug: string;
  sku: string;
  name: string;
  thumb: string;
}

function createStore<T>(key: string) {
  let state: T[] = [];
  try {
    const raw = localStorage.getItem(key);
    if (raw) state = JSON.parse(raw);
  } catch {
    state = [];
  }
  const listeners = new Set<() => void>();

  const set = (next: T[]) => {
    state = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage unavailable (private mode) — keep in memory */
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (l: () => void) => {
    listeners.add(l);
    // Keep tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      try {
        state = e.newValue ? JSON.parse(e.newValue) : [];
      } catch {
        state = [];
      }
      l();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener('storage', onStorage);
    };
  };

  return { get: () => state, set, subscribe };
}

const quoteStore = createStore<QuoteItem>('rf-quote');
const wishStore = createStore<WishItem>('rf-wishlist');

export const useQuote = () => useSyncExternalStore(quoteStore.subscribe, quoteStore.get, quoteStore.get);
export const useWishlist = () => useSyncExternalStore(wishStore.subscribe, wishStore.get, wishStore.get);

export const quote = {
  add(item: Omit<QuoteItem, 'qty'>, qty = 1) {
    const items = quoteStore.get();
    const existing = items.find((i) => i.slug === item.slug);
    quoteStore.set(
      existing
        ? items.map((i) => (i.slug === item.slug ? { ...i, qty: Math.min(9999, i.qty + qty) } : i))
        : [...items, { ...item, qty }]
    );
  },
  setQty(slug: string, qty: number) {
    const n = Math.max(1, Math.min(9999, Math.floor(qty) || 1));
    quoteStore.set(quoteStore.get().map((i) => (i.slug === slug ? { ...i, qty: n } : i)));
  },
  remove(slug: string) {
    quoteStore.set(quoteStore.get().filter((i) => i.slug !== slug));
  },
  clear() {
    quoteStore.set([]);
  },
};

export const wishlist = {
  toggle(item: WishItem) {
    const items = wishStore.get();
    wishStore.set(items.some((i) => i.slug === item.slug) ? items.filter((i) => i.slug !== item.slug) : [...items, item]);
  },
  remove(slug: string) {
    wishStore.set(wishStore.get().filter((i) => i.slug !== slug));
  },
};
