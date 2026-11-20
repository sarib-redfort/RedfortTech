// Turns raw WP REST dumps into the frontend's static data files.
// Usage: node gen.mjs <outDir>
import * as cheerio from 'cheerio';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const raw = (f) => JSON.parse(readFileSync(`raw/${f}.json`, 'utf8'));
const UP = 'https://redforttech.com/wp-content/uploads/';
const UP_ALT = 'https://redforttech-com.us.stackstaging.com/wp-content/uploads/';

const decode = (s) => cheerio.load(`<i>${s}</i>`)('i').text().replace(/\s+/g, ' ').trim();

/** Upload URL -> path relative to wp-content/uploads (resolved at runtime by media()). */
const rel = (u) => {
  if (!u) return '';
  if (u.startsWith(UP)) return u.slice(UP.length);
  if (u.startsWith(UP_ALT)) return u.slice(UP_ALT.length);
  return u;
};

/** Defect 1: competitor name in copy. */
const fixCopy = (s) => s.replace(/TechSur Solutions/g, 'RedFort Tech').replace(/TechSur/g, 'RedFort Tech');

const KEEP = new Set(['h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'a', 'img', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'figure', 'figcaption', 'hr']);

/** Reduce WP/Elementor markup to semantic HTML; rewrite internal links to relative. */
function cleanHtml(html) {
  const $ = cheerio.load(html, null, false);
  $('script, style, noscript, iframe, form, svg, .sharedaddy, .jp-relatedposts').remove();
  $('h1').each((_, el) => { el.tagName = 'h2'; }); // page owns the single H1
  // Unwrap everything not in KEEP, innermost first.
  let changed = true;
  while (changed) {
    changed = false;
    $('*').each((_, el) => {
      if (!KEEP.has(el.tagName)) { $(el).replaceWith($(el).contents()); changed = true; }
    });
  }
  $('*').each((_, el) => {
    const a = el.attribs || {};
    const keep = {};
    if (el.tagName === 'a' && a.href) {
      let h = a.href;
      if (h.startsWith('https://redforttech.com/') && !h.includes('/wp-content/')) h = h.slice('https://redforttech.com'.length);
      keep.href = h;
      if (/^https?:/.test(h)) { keep.target = '_blank'; keep.rel = 'noopener noreferrer'; }
    }
    if (el.tagName === 'img') {
      keep.src = (a.src || '').replace(UP_ALT, UP);
      keep.alt = a.alt || '';
      keep.loading = 'lazy';
      if (a.width) keep.width = a.width;
      if (a.height) keep.height = a.height;
    }
    if ((el.tagName === 'td' || el.tagName === 'th') && a.colspan) keep.colspan = a.colspan;
    el.attribs = keep;
  });
  // Accordion toggles and icon placeholders from Elementor.
  $('a[href^="#"]').each((_, el) => { $(el).replaceWith($(el).contents()); });
  $('i').each((_, el) => { if (!$(el).text().trim()) $(el).remove(); });
  $('a').each((_, el) => { if (!$(el).text().trim() && !$(el).find('img').length) $(el).remove(); });
  // Drop empty paragraphs / headings.
  $('p, h2, h3, h4, h5, h6, li').each((_, el) => {
    const $el = $(el);
    if (!$el.text().replace(/ /g, '').trim() && !$el.find('img').length) $el.remove();
  });
  return fixCopy(
    $.html()
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .replace(/\s+<\/(p|h\d|li)>/g, '</$1>')
      .replace(/<(p|h\d|li)>\s+/g, '<$1>')
      .replace(/(<br>)+<\/p>/g, '</p>')
      .trim()
  );
}

const excerptOf = (p) => decode(p.excerpt.rendered).replace(/\s*\[?…\]?\s*$|\s*Continue reading.*$/i, '').slice(0, 220);

// ── Categories ─────────────────────────────────────────────────────────────
// WooCommerce's default 'uncategorized' term was renamed Office Accessories on the source; give it a real slug.
const pcats = raw('productCategories').map((c) => ({ slug: c.slug === 'uncategorized' ? 'office-accessories' : c.slug, name: decode(c.name).replace('Office furnitures', 'Office Furnitures'), count: c.count, image: rel(c.image?.src) }));
const catIndex = Object.fromEntries(pcats.map((c, i) => [c.slug, i]));

// ── Products (compact tuples to keep the chunk small) ──────────────────────
// [slug, sku, name, catIndex, thumb, full]
const products = raw('products').map((p) => {
  const sku = decode(p.name);
  let name = decode(p.description || p.short_description || '');
  name = name.replace(new RegExp(`\\s*\\(${sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\)\\s*$`, 'i'), '').trim();
  const img = p.images?.[0];
  const cat = p.categories?.[0]?.slug ?? 'office-accessories'; // products without a term fall in the default category
  return [p.slug, sku, name, cat in catIndex ? catIndex[cat] : -1, rel(img?.thumbnail), rel(img?.src)];
});
// Shop default order: WooCommerce default = menu_order, then title. Sort by SKU to match the source listing.
products.sort((a, b) => a[1].localeCompare(b[1]));

// ── Posts ──────────────────────────────────────────────────────────────────
const postCats = Object.fromEntries(raw('categories').map((c) => [c.id, { slug: c.slug, name: decode(c.name) }]));
const posts = raw('posts').map((p) => ({
  slug: p.slug,
  title: fixCopy(decode(p.title.rendered)),
  date: p.date.slice(0, 10),
  modified: p.modified.slice(0, 10),
  excerpt: fixCopy(excerptOf(p)),
  image: rel(p._embedded?.['wp:featuredmedia']?.[0]?.source_url),
  categories: p.categories.map((id) => postCats[id]).filter(Boolean),
  html: cleanHtml(p.content.rendered),
}));
// Display names for the source's placeholder category labels (Defect 13 area: "Uncategorized" shown publicly).
const CAT_LABEL = { uncategorized: 'News', 'blogs-04-1': 'Technology' };
const usedCats = {};
for (const p of posts) for (const c of p.categories) usedCats[c.slug] = CAT_LABEL[c.slug] || c.name;

// ── Article published as a page on the source (not in the blog listing) ────
// The other article-page slug (enhancing-…) is also a post with the same slug; the post wins.
const pages = raw('pages');
const pageArticle = (() => {
  const slug = 'addressing-federal-workforce-challenges-with-red-fort-techs-staff-augmentation-services';
  const p = pages.find((x) => x.slug === slug);
  return { slug, title: fixCopy(decode(p.title.rendered)), date: p.date.slice(0, 10), modified: p.modified.slice(0, 10), excerpt: '', image: rel(p._embedded?.['wp:featuredmedia']?.[0]?.source_url), categories: [], html: cleanHtml(p.content.rendered), listed: false };
})();

const articles = [...posts.map((p) => ({ ...p, listed: true })), pageArticle].sort((a, b) => b.date.localeCompare(a.date));
const index = articles.map(({ html, modified, categories, ...rest }) => ({ ...rest, modified, categories: categories.map((c) => c.slug), words: html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length }));
const content = Object.fromEntries(articles.map((a) => [a.slug, a.html]));

writeFileSync(`${OUT}/products.json`, JSON.stringify(products));
writeFileSync(`${OUT}/catalog.json`, JSON.stringify({ categories: pcats }));
writeFileSync(`${OUT}/posts-index.json`, JSON.stringify({ posts: index, categories: usedCats }));
writeFileSync(`${OUT}/posts-content.json`, JSON.stringify(content));
console.log('products', products.length, 'articles', articles.length, 'cats', pcats.length, usedCats);
console.log('noName', products.filter((p) => !p[2]).length, 'noImg', products.filter((p) => !p[4]).length, 'noCat', products.filter((p) => p[3] < 0).length);
