import React, { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { FAQSection } from '../components/FAQSection';
import { publicApi } from '../utils/axios';
import { extractData, extractOne, stripHtml, truncate, str, strList } from '../utils/api';
import { PageHeader, Section } from '../components/Section';

interface IndustryCard {
  id: string;
  title: string;
  image: string;
  categories: string[];
  summary: string;
  /** Kept so a detail page opened from this list still has a body. */
  content: string;
}

export const IndustriesPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);

  const { cmsData } = useCMS();
  const [pageData, setPageData] = useState(cmsData.industriesPage);
  const [industries, setList] = useState<IndustryCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      // Page heading — this page previously only used the static context value.
      try {
        const pageResponse = await publicApi.get('/public/industries/page');
        if (!cancelled) {
          const record = extractOne(pageResponse.data);
          if (record) {
            setPageData({
              heading: str(record.title) || cmsData.industriesPage.heading,
              description: str(record.description) || cmsData.industriesPage.description,
            });
          }
        }
      } catch {
        /* Fall back to the CMS context defaults. */
      }

      try {
        const response = await publicApi.get('/public/industries');
        if (!cancelled) {
          const mapped = extractData(response.data)
            .filter((i) => i.isActive !== false)
            .map((item) => ({
              id: str(item.id),
              title: str(item.title) || str(item.name),
              image: str(item.image),
              categories: strList(item.categories),
              summary: truncate(stripHtml(str(item.content) || str(item.description)), 170),
              content: str(item.content) || str(item.description),
            }));
          setList(mapped);
        }
      } catch {
        if (!cancelled) setList([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div id="industries-page" ref={containerRef}>
      <PageHeader heading={pageData.heading} description={pageData.description} />

      <Section surface="paper">
        {isLoading ? (
          <ul className="border-t border-line">
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="border-b border-line py-8">
                <div className="h-6 w-48 rounded-xs bg-paper-deep" />
                <div className="mt-4 h-3 w-2/3 rounded-xs bg-paper-deep" />
              </li>
            ))}
          </ul>
        ) : industries.length === 0 ? (
          <p className="text-ink-muted">
            Industries will appear here once they are published in the CMS.
          </p>
        ) : (
          /* A full-width row per sector. The listing is read top to bottom
             rather than scanned as tiles, so each row has space for the summary
             that the homepage grid has to truncate. */
          <ul data-reveal-group className="border-t border-line">
            {industries.map((industry, index) => (
              <li key={industry.id} className="border-b border-line">
                <Link
                  href={`/industries/${industry.id}`}
                  className="group grid items-start gap-x-8 gap-y-3 py-8 transition-colors duration-200 hover:bg-brand-white md:grid-cols-12 md:py-10"
                >
                  <span
                    className="font-display text-h3 font-extrabold leading-none text-line-strong transition-colors duration-200 group-hover:text-brand-red md:col-span-1"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <h2 className="text-h2 font-extrabold text-ink group-hover:text-brand-red md:col-span-4">
                    {industry.title}
                  </h2>

                  <div className="md:col-span-6">
                    {industry.summary && (
                      <p className="text-body text-ink-muted">{industry.summary}</p>
                    )}
                    {industry.categories.length > 0 && (
                      <p className="mt-3 text-micro text-ink-subtle">
                        {industry.categories.slice(0, 3).join(', ')}
                      </p>
                    )}
                  </div>

                  <span className="flex items-center md:col-span-1 md:justify-end">
                    <ArrowRight
                      className="h-5 w-5 text-brand-red transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <FAQSection section="industries" />
    </div>
  );
};
