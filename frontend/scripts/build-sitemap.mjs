// Writes public/sitemap.xml and public/robots.txt from the static site data.
// Runs before every build (npm "prebuild"), so the sitemap never drifts from the content.
// URLs keep the source's slugs and trailing slashes (NF-09: preserve rankings).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = (f) => JSON.parse(readFileSync(join(root, 'src/data/site', f), 'utf8'));
const SITE = 'https://redforttech.com';

const pages = [
  '/', '/about-us/', '/security-solutions/', '/training-solutions/', '/staffing-solutions/',
  '/integration-solutions/', '/management-solutions/', '/it-infra-office-supplies/', '/contact/',
  '/our-products/', '/shop/', '/blog/',
];
const { posts, categories: postCats } = data('posts-index.json');
const { categories } = data('catalog.json');
const products = data('products.json');

const urls = [
  ...pages.map((p) => ({ loc: p })),
  ...posts.map((p) => ({ loc: `/${p.slug}/`, lastmod: p.modified })),
  ...Object.keys(postCats).map((c) => ({ loc: `/category/${c}/` })),
  ...categories.map((c) => ({ loc: `/product-category/${c.slug}/` })),
  ...products.map(([slug]) => ({ loc: `/product/${slug}/` })),
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `  <url><loc>${esc(SITE + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n') +
  '\n</urlset>\n';
writeFileSync(join(root, 'public/sitemap.xml'), xml);

writeFileSync(
  join(root, 'public/robots.txt'),
  ['User-agent: *', 'Disallow: /admin', 'Disallow: /request-quote/', 'Disallow: /wishlist/', 'Disallow: /*?s=', '', `Sitemap: ${SITE}/sitemap.xml`, ''].join('\n')
);
console.log(`sitemap.xml: ${urls.length} URLs`);
