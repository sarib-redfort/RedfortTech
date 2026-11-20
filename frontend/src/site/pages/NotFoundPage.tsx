import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useSeo } from '../seo';

/**
 * Real 404 view. The source's demo pages (/our-team/, /portfolio/, /404-page/)
 * also land here (defect 5). noindex keeps them out of search results.
 */
export const NotFoundPage: React.FC = () => {
  const { navigate } = useRouter();
  const [q, setQ] = useState('');
  useSeo({ title: 'Page Not Found - RedFort Tech', description: 'The page you were looking for could not be found.', noindex: true });

  return (
    <section className="py-20 md:py-28">
      <div className="site-container max-w-2xl text-center">
        <p className="font-narrow text-8xl font-bold text-site-red md:text-9xl">404</p>
        <h1 className="mt-4 font-mont text-3xl font-bold uppercase tracking-wide">Page Not Found</h1>
        <p className="mt-4 text-lg">The page may have moved or no longer exists. Search the site or use one of the links below.</p>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/?s=${encodeURIComponent(q.trim())}`);
          }}
          className="mx-auto mt-8 flex max-w-md"
        >
          <label htmlFor="nf-search" className="sr-only">
            Search
          </label>
          <input id="nf-search" type="search" name="s" value={q} onChange={(e) => setQ(e.target.value)} className="site-input" placeholder="Search…" />
          <button type="submit" className="site-btn site-btn-solid !min-h-[2.875rem]">
            Search
          </button>
        </form>
        <ul className="mt-10 flex flex-wrap justify-center gap-3">
          {[
            ['/', 'Home'],
            ['/about-us/', 'About us'],
            ['/shop/', 'Shop'],
            ['/blog/', 'News & Blog'],
            ['/contact/', 'Contact'],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} className="site-btn">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
