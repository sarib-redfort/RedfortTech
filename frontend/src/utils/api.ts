/**
 * Shared helpers for reading API responses and rendering rich-text content.
 *
 * The API returns collections in a few different envelopes depending on the
 * endpoint, so `extractData` accepts all of them rather than each caller
 * guessing. Previously these helpers were copy-pasted across ~25 files.
 */

/** Pull an array out of a response body, whatever envelope it arrived in. */
export const extractData = (response: unknown): Record<string, unknown>[] => {
  if (Array.isArray(response)) return response as Record<string, unknown>[];

  if (response && typeof response === 'object') {
    const obj = response as Record<string, unknown>;

    // { data: [...] }
    if (Array.isArray(obj.data)) return obj.data as Record<string, unknown>[];

    // { data: { items: [...] } } — paginated responses
    if (obj.data && typeof obj.data === 'object') {
      const inner = obj.data as Record<string, unknown>;
      if (Array.isArray(inner.items)) return inner.items as Record<string, unknown>[];
    }

    // { items: [...] }
    if (Array.isArray(obj.items)) return obj.items as Record<string, unknown>[];
  }

  return [];
};

/** Pull a single object out of a response body (`{ data: {...} }` or the object itself). */
export const extractOne = (response: unknown): Record<string, unknown> | null => {
  if (!response || typeof response !== 'object') return null;

  const obj = response as Record<string, unknown>;
  if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) {
    return obj.data as Record<string, unknown>;
  }

  return obj;
};

/**
 * Strip HTML tags and decode entities, so rich-text content can be shown as
 * plain text in previews, tables and search results.
 */
export const stripHtml = (html: string = ''): string => {
  if (!html) return '';

  const withoutTags = html.replace(/<[^>]*>/g, ' ');

  // Prefer the browser's own entity decoding; fall back to the common entities.
  let decoded = withoutTags;
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = withoutTags;
    decoded = textarea.value;
  } else {
    decoded = withoutTags
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  return decoded.replace(/\s+/g, ' ').trim();
};

/** Truncate plain text on a whole character count, adding an ellipsis. */
export const truncate = (text: string, maxLength: number): string => {
  if (!text || text.length <= maxLength) return text || '';
  const cut = text.slice(0, maxLength);
  // Back up to the last word boundary so a preview does not end mid-word
  // ("...using Artifici..."). Falls through when there is no space to find.
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut;
  return trimmed.replace(/[\s,;:.]+$/, '') + '…';
};

/** Strip HTML then truncate — the usual "preview line" for a rich-text field. */
export const getTextPreview = (html: string, maxLength: number = 150): string =>
  truncate(stripHtml(html), maxLength);

/**
 * Pull the `<li>` entries out of CMS rich text.
 *
 * Service and industry bodies are authored as an intro paragraph followed by a
 * list. Surfacing that list directly is far more useful to a visitor than a
 * truncated paragraph, so cards render the items rather than a summary.
 */
export const extractListItems = (html: string): string[] => {
  if (!html) return [];
  const items = html.match(/<li\b[^>]*>([\s\S]*?)<\/li>/gi);
  if (!items) return [];
  return items
    .map((item) => stripHtml(item))
    .filter((text) => text.length > 0);
};

/** The text before the first list, used as a card's opening line. */
export const extractLead = (html: string): string => {
  if (!html) return '';
  const beforeList = html.split(/<(?:ul|ol)\b/i)[0];
  return stripHtml(beforeList);
};

/**
 * Shifts headings in CMS rich text so the highest level present becomes `h2`.
 *
 * Editors commonly start a body with `<h3>`, which sits two levels below the
 * page `h1` and leaves a gap in the document outline. Relative depth between
 * headings is preserved; only the starting level moves.
 */
export const normalizeHeadings = (html: string): string => {
  if (!html) return '';

  const levels = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  if (levels.length === 0) return html;

  const highest = Math.min(...levels);
  if (highest === 2) return html;

  const shift = 2 - highest;
  return html.replace(/<(\/?)h([1-6])\b/gi, (_match, slash: string, level: string) => {
    const next = Math.min(6, Math.max(2, Number(level) + shift));
    return `<${slash}h${next}`;
  });
};

/** Read a string field that may be missing or the wrong type. */
export const str = (value: unknown): string => (typeof value === 'string' ? value : '');

/** Read a string-array field that may be missing or the wrong type. */
export const strList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
