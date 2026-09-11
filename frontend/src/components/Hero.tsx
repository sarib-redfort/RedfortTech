import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, str } from '../utils/api';
import heroOfficeDefault from '../assets/images/hero_office_workspace_1785247724174.jpg';

/**
 * Opening section — one of two dark bookends on the page, the other being the
 * closing contact block.
 *
 * The practice names sit directly under the headline because the first thing a
 * visitor needs to know is which roles they can actually hire here. They come
 * from the published services, so the strip stays in step with the CMS.
 */
export const Hero: React.FC = () => {
  const { cmsData } = useCMS();
  const heroData = cmsData.homepage.hero;
  const [practices, setPractices] = useState<{ id: string; title: string }[]>([]);

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/services')
      .then((response) => {
        if (cancelled) return;
        setPractices(
          extractData(response.data)
            .filter((s) => s.isActive !== false)
            .map((s) => ({ id: str(s.id), title: str(s.title) }))
            .filter((s) => s.title)
        );
      })
      .catch(() => {
        /* The strip is supporting detail; the hero stands without it. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="hero-section"
      aria-labelledby="hero-heading"
      className="on-dark bg-brand-black text-brand-white"
    >
      <div className="rf-container">
        <div className="grid items-center gap-12 py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="lg:col-span-6">
            <h1 id="hero-heading" className="rf-rise text-display font-extrabold text-brand-white">
              {heroData.heading}
            </h1>

            {heroData.description && (
              <p className="rf-rise rf-rise-2 rf-measure mt-6 text-lead text-onblack-muted">
                {heroData.description}
              </p>
            )}

            <div className="rf-rise rf-rise-3 mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link id="hero-primary-cta" href="/contact" className="rf-btn rf-btn-primary">
                Tell us which roles you need
              </Link>
              <Link id="hero-secondary-cta" href="/services" className="rf-btn rf-btn-onblack">
                See the roles we staff
              </Link>
            </div>
          </div>

          <div className="rf-rise rf-rise-2 lg:col-span-6">
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-px top-0 z-10 h-20 w-0.5 bg-brand-red"
              />
              <img
                src={heroData.heroImage || heroOfficeDefault}
                alt=""
                width={1440}
                height={900}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="aspect-16/10 w-full rounded-sm border border-onblack-line object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Practice strip — the offer, stated plainly, above the fold on desktop. */}
      {practices.length > 0 && (
        <div className="border-t border-onblack-line">
          <div className="rf-container">
            <ul className="grid divide-y divide-onblack-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5">
              {practices.map((practice, i) => (
                <li
                  key={practice.id}
                  className={`lg:border-l lg:border-onblack-line ${i === 0 ? 'lg:border-l-0' : ''}`}
                >
                  <Link
                    href={`/services/${practice.id}`}
                    className="group flex min-h-16 items-center gap-3 py-4 lg:px-5"
                  >
                    <span aria-hidden="true" className="h-4 w-0.5 shrink-0 bg-brand-red" />
                    <span className="text-small font-semibold text-onblack-muted transition-colors group-hover:text-brand-white">
                      {practice.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};
