/**
 * Third-party scripts carried over from the source (GC-12, GC-13; Q3 = keep IDs).
 * Loaded only in production builds, after the page has finished loading, so
 * development traffic never reaches the live analytics and the scripts never
 * compete with the first paint.
 */
import { TRACKING } from './config';

declare global {
  interface Window {
    dataLayer?: unknown[];
    _stq?: unknown[];
    Tawk_API?: Record<string, unknown>;
    Tawk_LoadStart?: Date;
  }
}

let started = false;

const addScript = (src: string) => {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
};

/** ISO year + week, the format stats.wp.com uses for its script name (e.g. e-202647.js). */
const isoWeekTag = () => {
  const d = new Date();
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}${String(week).padStart(2, '0')}`;
};

export const startTrackers = () => {
  if (started || !import.meta.env.PROD || import.meta.env.VITE_DISABLE_TRACKING === 'true') return;
  started = true;

  const run = () => {
    // Google Tag Manager
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    addScript(`https://www.googletagmanager.com/gtm.js?id=${TRACKING.gtm}`);

    // Jetpack Stats
    window._stq = window._stq || [];
    addScript(`https://stats.wp.com/e-${isoWeekTag()}.js`);

    // Tawk.to live chat
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://embed.tawk.to/${TRACKING.tawk}`;
    s.charset = 'UTF-8';
    s.setAttribute('crossorigin', '*');
    document.body.appendChild(s);
  };

  if (document.readyState === 'complete') window.setTimeout(run, 1500);
  else window.addEventListener('load', () => window.setTimeout(run, 1500), { once: true });
};

/** Report an SPA route change to GTM and Jetpack. */
export const trackPageview = (path: string) => {
  if (!started) return;
  window.dataLayer?.push({ event: 'virtual_pageview', page_path: path, page_title: document.title });
  window._stq?.push(['view', { v: 'ext', blog: TRACKING.jetpackBlog, post: '0', tz: '0', srv: 'redforttech.com' }]);
};
