/**
 * Site-wide constants for the public RedFort Tech site.
 * Company data matches redforttech.com as audited on 19 Nov 2026.
 */

/**
 * Base URL for every image and file path in this site's data.
 * Paths are stored relative to WordPress's `wp-content/uploads/`, so moving the
 * media to Cloudinary (or anywhere else) is a one-line change via VITE_MEDIA_BASE.
 */
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_BASE || 'https://redforttech.com/wp-content/uploads/').replace(
  /\/?$/,
  '/'
);

/** Resolve an uploads-relative path to a full URL. Absolute URLs pass through. */
export const media = (path: string): string => {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return MEDIA_BASE + path.replace(/^\//, '');
};

export const SITE_URL = 'https://redforttech.com';

export const COMPANY = {
  name: 'RedFort Tech',
  legalName: 'RedFort Technologies LLC',
  gsaMas: '47QTCA24D00A9',
  addressLines: ['2251 Pimmit Dr, Unit 229', 'Falls Church, VA 22043'],
  phone: '(571) 423-0424',
  phoneHref: 'tel:+15714230424',
  fax: '(571) 730-5090',
  email: 'info@redforttech.com',
  facebook: 'https://www.facebook.com/profile.php?id=100064342950448',
  linkedin: 'https://www.linkedin.com/company/redfort-tech/',
  storeUrl: 'https://redforttech.store/',
  usUrl: 'https://redforttech.us/',
  servicesUrl: 'https://redfortservices.com/',
  capabilityStatement: '2024/11/RedFort-Cap-Statement-Org.pdf',
  certificate: '2024/11/ISO-AND-CMMI-LEVEL-1-CERTIFIED-1-1.pdf',
  logoLight: 'thegem/logos/logo_b6cc9fdabe5b94f1683b73229eea6b1a_1x.png',
  logoDark: '2019/05/LOGO-REDfort-black.png',
};

export interface NavItem {
  label: string;
  href: string;
}

export interface SolutionItem extends NavItem {
  description: string;
  icon: 'shield' | 'training' | 'staffing' | 'integration' | 'management' | 'infra';
}

/**
 * "Solutions" dropdown. Groups the three service pages from the source menu
 * with the two that were orphaned (defect 12) and IT Infra & Office Supplies.
 */
export const SOLUTIONS_NAV: SolutionItem[] = [
  { label: 'Security Solutions', href: '/security-solutions/', icon: 'shield', description: 'Cybersecurity, supplier audits and IT system audits.' },
  { label: 'Training Solutions', href: '/training-solutions/', icon: 'training', description: '3,200+ courses: AWS, Cisco, CompTIA, Microsoft.' },
  { label: 'Staffing Solutions', href: '/staffing-solutions/', icon: 'staffing', description: 'Traditional, temp-to-hire, direct hire, payrolling.' },
  { label: 'Integration Solutions', href: '/integration-solutions/', icon: 'integration', description: 'Cloud, data and application integration.' },
  { label: 'Management Solutions', href: '/management-solutions/', icon: 'management', description: 'Application management, IT consulting, disaster recovery.' },
  { label: 'IT Infra & Office Supplies', href: '/it-infra-office-supplies/', icon: 'infra', description: 'GSA MAS contract holder: IT products and supplies.' },
];

export type TopNavItem = NavItem | { label: string; children: SolutionItem[] };

/** Primary menu: the source's 9 items, with the service pages grouped under Solutions. */
export const PRIMARY_NAV: TopNavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Our Products', href: COMPANY.storeUrl },
  { label: 'About us', href: '/about-us/' },
  { label: 'Solutions', children: SOLUTIONS_NAV },
  { label: 'News & Blog', href: '/blog/' },
  { label: 'Contact', href: '/contact/' },
];

/** Footer "Solutions" column — links the pages that were orphaned on the source (defect 12). */
export const FOOTER_SOLUTIONS: NavItem[] = [
  { label: 'Security Solutions', href: '/security-solutions/' },
  { label: 'Training Solutions', href: '/training-solutions/' },
  { label: 'Staffing Solutions', href: '/staffing-solutions/' },
  { label: 'Integration Solutions', href: '/integration-solutions/' },
  { label: 'Management Solutions', href: '/management-solutions/' },
  { label: 'IT Infra & Office Supplies', href: '/it-infra-office-supplies/' },
];

export const FOOTER_CATALOG: NavItem[] = [
  { label: 'Product Catalog', href: '/our-products/' },
  { label: 'Shop All Products', href: '/shop/' },
  { label: 'Request a Quote', href: '/request-quote/' },
  { label: 'Wishlist', href: '/wishlist/' },
];

/** Third-party IDs carried over from the source (Q3: keep the same IDs). */
export const TRACKING = {
  gtm: 'GTM-TGL826CX',
  tawk: '69553523c535bd197e4b82ee/1jdqdf5ba',
  jetpackBlog: '235422299',
};

export const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || /^(mailto|tel):/.test(href);

/** Strip trailing slashes for route matching: `/about-us/` → `/about-us`, `/` stays `/`. */
export const normalizePath = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p) || '/';

export const formatDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
