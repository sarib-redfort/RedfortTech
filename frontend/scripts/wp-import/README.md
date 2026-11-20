# WordPress import

Regenerates `src/data/site/*.json` from the live redforttech.com REST API (read-only GETs).

```bash
cd frontend/scripts/wp-import
npm init -y && npm i cheerio@1.0.0     # one-off, not a frontend dependency
mkdir -p raw && node fetch.mjs raw      # pages, posts, categories, 1,990 products
node gen.mjs ../../src/data/site        # cleans HTML, fixes copy, writes the JSON
cd ../.. && npm run sitemap
```

`gen.mjs` applies the fixes from the requirements document: competitor name removed,
internal links made relative, `uncategorized` product term renamed `office-accessories`.
Image paths are stored relative to `wp-content/uploads/`; set `VITE_MEDIA_BASE` to move them (e.g. to Cloudinary).
