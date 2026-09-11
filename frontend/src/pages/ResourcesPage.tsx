import React, { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { useCMS } from '../context/CMSContext';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { FAQSection } from '../components/FAQSection';
import { publicApi } from '../utils/axios';
import { extractData, extractOne, getTextPreview, str, strList } from '../utils/api';
import { PageHeader, Section, gridColsClass, lastCellSpanClass, soloFeature } from '../components/Section';

interface ResourceCard {
  id: string;
  title: string;
  image: string;
  author: string;
  publishDate: string;
  categories: string[];
  summary: string;
  /** Kept so a detail page opened from this list still has a body. */
  content: string;
}

const formatDate = (iso: string): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const ResourcesPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);

  const { cmsData } = useCMS();
  const [pageData, setPageData] = useState(cmsData.resourcesPage);
  const [resources, setList] = useState<ResourceCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const pageResponse = await publicApi.get('/public/resources/page');
        if (!cancelled) {
          const record = extractOne(pageResponse.data);
          if (record) {
            setPageData({
              heading: str(record.title) || cmsData.resourcesPage.heading,
              description: str(record.description) || cmsData.resourcesPage.description,
            });
          }
        }
      } catch {
        /* Fall back to the CMS context defaults. */
      }

      try {
        const response = await publicApi.get('/public/resources');
        if (!cancelled) {
          const mapped = extractData(response.data).map((item) => ({
            id: str(item.id),
            title: str(item.resourceTitle) || str(item.title),
            image: str(item.featuredCoverImage) || str(item.image),
            author: str(item.authorName),
            publishDate: str(item.publishDate),
            categories: strList(item.categories),
            summary: getTextPreview(str(item.content), 170),
            content: str(item.content),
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

  const isSolo = resources.length === 1;
  const solo = soloFeature(isSolo);

  return (
    <div id="resources-page" ref={containerRef}>
      <PageHeader heading={pageData.heading} description={pageData.description} />

      <Section surface="paper">
        {isLoading ? (
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-16/10 rounded-sm bg-paper-deep" />
                <div className="mt-4 h-5 w-3/4 rounded-xs bg-paper-deep" />
              </div>
            ))}
          </div>
        ) : resources.length === 0 ? (
          <p className="text-ink-muted">
            Articles will appear here once they are published in the CMS.
          </p>
        ) : (
          <ul
            data-reveal-group
            className={`grid gap-10 ${isSolo ? '' : gridColsClass(resources.length, 3)}`}
          >
            {resources.map((resource, index) => (
              <li
                key={resource.id}
                className={
                  index === resources.length - 1 && !isSolo
                    ? lastCellSpanClass(resources.length, 3)
                    : ''
                }
              >
                <article>
                  <Link href={`/resources/${resource.id}`} className={`group ${solo.link}`}>
                    {resource.image && (
                      <img
                        src={resource.image}
                        alt=""
                        width={800}
                        height={500}
                        loading="lazy"
                        decoding="async"
                        className={`aspect-16/10 w-full rounded-sm border border-line object-cover ${solo.media}`}
                      />
                    )}

                    <div className={solo.body}>
                      {resource.categories.length > 0 && (
                        <p className={`${isSolo ? '' : 'mt-4'} text-micro text-brand-red`}>
                          {resource.categories[0]}
                        </p>
                      )}

                      <h2
                        className={`mt-2 text-ink group-hover:text-brand-red ${
                          isSolo ? 'text-h2 font-extrabold' : 'text-h3 font-bold'
                        }`}
                      >
                        {resource.title}
                      </h2>

                      {resource.summary && (
                        <p className="mt-2 text-small text-ink-muted">{resource.summary}</p>
                      )}

                      {(resource.author || resource.publishDate) && (
                        <p className="mt-3 text-micro text-ink-subtle">
                          {[resource.author, formatDate(resource.publishDate)]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      )}
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <FAQSection section="resources" />
    </div>
  );
};
