import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useSeo } from '../seo';
import { Arrow } from '../ui';

/**
 * Real 404 view. The source's demo pages (/our-team/, /portfolio/, /404-page/)
 * also land here (defect 5). noindex keeps them out of search results.
 */
export const NotFoundPage: React.FC = () => {
  const { navigate } = useRouter();
  const [q, setQ] = useState('');
  useSeo({ title: 'Page Not Found - RedFort Tech', description: 'The page you were looking for could not be found.', noindex: true });

  return (
    <section data-hero="" className="site-light py-24 md:py-36">
      <div className="site-container max-w-3xl">
        <p data-fade="0" className="font-display text-sm font-bold tracking-[0.14em] text-site-red">
          ERROR 404
        </p>
        <h1 data-split="" className="site-display mt-5">
          Page Not Found
        </h1>
        <p data-fade="0.3" className="site-lead mt-6 max-w-xl">
          The page may have moved or no longer exists. Search the site or use one of the links below.
        </p>
        <form
          data-fade="0.4"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/?s=${encodeURIComponent(q.trim())}`);
          }}
          className="mt-10 flex max-w-lg gap-2"
        >
          <label htmlFor="nf-search" className="sr-only">
            Search
          </label>
          <input id="nf-search" type="search" name="s" value={q} onChange={(e) => setQ(e.target.value)} className="site-input" placeholder="Search…" />
          <button type="submit" className="site-btn site-btn-dark">
            Search <Arrow />
          </button>
        </form>
        <ul data-fade="0.5" className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-s-line pt-8">
          {[
            ['/', 'Home'],
            ['/about-us/', 'About us'],
            ['/shop/', 'Shop'],
            ['/blog/', 'News & Blog'],
            ['/contact/', 'Contact'],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} className="site-link">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
