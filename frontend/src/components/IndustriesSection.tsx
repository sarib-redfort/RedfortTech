import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, stripHtml, truncate, str, strList } from '../utils/api';
import {
  Section,
  SectionHeading,
  gridColsClass,
  lastCellSpanClass,
  GRID_WALL,
  GRID_CELL,
} from './Section';

interface IndustryCard {
  id: string;
  title: string;
  categories: string[];
  summary: string;
  /** Kept so a detail page opened from this list still has a body. */
  content: string;
}

export const IndustriesSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();
  const [industries, setList] = useState<IndustryCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const sectionData = cmsData.homepage.industries;

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/industries')
      .then((response) => {
        if (cancelled) return;
        const mapped = extractData(response.data)
          .filter((i) => i.isActive !== false)
          .map((item) => ({
            id: str(item.id),
            // The API uses `title`; older records may carry `name`.
            title: str(item.title) || str(item.name),
            categories: strList(item.categories),
            summary: truncate(stripHtml(str(item.content) || str(item.description)), 120),
            content: str(item.content) || str(item.description),
          }));
        setList(mapped);
      })
      .catch(() => {
        if (!cancelled) setList([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Section id="industries-section" surface="white" divided aria-labelledby="industries-heading">
      <div ref={sectionRef}>
        <SectionHeading
          id="industries-heading"
          heading={sectionData.heading}
          description={sectionData.description}
          action={
            <Link href="/industries" className="rf-link">
              All industries
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {isLoading ? (
          <div className={`mt-12 ${GRID_WALL} sm:grid-cols-2 lg:grid-cols-3`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`${GRID_CELL} min-h-56 p-7`}>
                <div className="h-8 w-10 rounded-xs bg-paper-deep" />
                <div className="mt-6 h-5 w-2/3 rounded-xs bg-paper-deep" />
                <div className="mt-4 h-3 w-full rounded-xs bg-paper-deep" />
              </div>
            ))}
          </div>
        ) : industries.length === 0 ? (
          <p className="mt-12 text-ink-muted">
            Industries will appear here once they are published in the CMS.
          </p>
        ) : (
          /* Numbered rather than illustrated. This grid is an index of the
             domains we staff into, so it is built to be scanned; the sector
             photograph belongs on the detail page, not repeated six times
             here. */
          <ul
            data-reveal-group
            className={`mt-12 ${GRID_WALL} ${gridColsClass(industries.length, 4)}`}
          >
            {industries.map((industry, index) => (
              <li
                key={industry.id}
                className={`${GRID_CELL} ${
                  index === industries.length - 1
                    ? lastCellSpanClass(industries.length, 4)
                    : ''
                }`}
              >
                <Link
                  href={`/industries/${industry.id}`}
                  className="group flex h-full flex-col transition-colors duration-200 hover:bg-paper"
                >
                  <div className="flex h-full flex-col p-7">
                    <span
                      className="font-display text-h2 font-extrabold leading-none text-line-strong transition-colors duration-200 group-hover:text-brand-red"
                      aria-hidden="true"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <h3 className="mt-5 text-h3 font-bold text-ink">{industry.title}</h3>

                    {industry.summary && (
                      <p className="mt-3 text-small text-ink-muted">{industry.summary}</p>
                    )}

                    {industry.categories.length > 0 && (
                      <p className="mt-auto pt-6 text-micro text-ink-subtle">
                        {industry.categories.slice(0, 3).join(', ')}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
};
