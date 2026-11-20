// Read-only GETs against redforttech.com REST APIs. Writes raw JSON to ./raw
import { writeFileSync } from 'node:fs';
const OUT = process.argv[2];
const B = 'https://redforttech.com';
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; site-migration)' };
async function all(path, per = 100) {
  const out = []; let page = 1, total = 1;
  do {
    const sep = path.includes('?') ? '&' : '?';
    const r = await fetch(`${B}${path}${sep}per_page=${per}&page=${page}`, { headers: UA });
    if (!r.ok) throw new Error(`${path} p${page}: ${r.status}`);
    total = Number(r.headers.get('x-wp-totalpages') || 1);
    out.push(...(await r.json())); page++;
  } while (page <= total);
  return out;
}
const jobs = {
  pages: '/wp-json/wp/v2/pages?_embed=wp:featuredmedia',
  posts: '/wp-json/wp/v2/posts?_embed=wp:featuredmedia,wp:term',
  categories: '/wp-json/wp/v2/categories',
  productCategories: '/wp-json/wc/store/v1/products/categories',
  products: '/wp-json/wc/store/v1/products',
};
for (const [k, p] of Object.entries(jobs)) {
  const d = await all(p);
  writeFileSync(`${OUT}/${k}.json`, JSON.stringify(d));
  console.log(k, d.length);
}
