import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, getTextPreview, str, strList } from '../utils/api';
import {
  Section,
  SectionHeading,
  gridColsClass,
  lastCellSpanClass,
  soloFeature,
} from './Section';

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

/** Formats an ISO date for display, falling back to an empty string. */
const formatDate = (iso: string): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const ResourcesSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();
  const [resources, setList] = useState<ResourceCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const sectionData = cmsData.homepage.blogs;

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/resources')
      .then((response) => {
        if (cancelled) return;
        const mapped = extractData(response.data).map((item) => ({
          id: str(item.id),
          title: str(item.resourceTitle) || str(item.title),
          image: str(item.featuredCoverImage) || str(item.image),
          author: str(item.authorName),
          publishDate: str(item.publishDate),
          categories: strList(item.categories),
          summary: getTextPreview(str(item.content), 140),
            content: str(item.content),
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

  if (!isLoading && resources.length === 0) return null;

  // Only the three most recent are shown on the homepage; the rest live on
  // /resources. A lone article is laid out across the width rather than left
  // as a narrow card beside two empty columns.
  const shown = resources.slice(0, 3);
  const isSolo = shown.length === 1;
  const solo = soloFeature(isSolo);

  return (
    <Section id="resources-section" surface="paper" aria-labelledby="resources-heading">
      <div ref={sectionRef}>
        <SectionHeading
          id="resources-heading"
          heading={sectionData.heading}
          description={sectionData.description}
          action={
            <Link href="/resources" className="rf-link">
              All resources
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {isLoading ? (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-16/10 rounded-sm bg-paper-deep" />
                <div className="mt-4 h-5 w-3/4 rounded-xs bg-paper-deep" />
              </div>
            ))}
          </div>
        ) : (
          <ul
            data-reveal-group
            className={`mt-12 grid gap-8 ${isSolo ? '' : gridColsClass(shown.length, 3)}`}
          >
            {shown.map((resource, index) => (
              <li
                key={resource.id}
                className={
                  index === shown.length - 1 && !isSolo
                    ? lastCellSpanClass(shown.length, 3)
                    : ''
                }
              >
                <article>
                  <Link
                    href={`/resources/${resource.id}`}
                    className={`group ${solo.link}`}
                  >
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

                      <h3
                        className={`mt-2 font-bold text-ink group-hover:text-brand-red ${
                          isSolo ? 'text-h2 font-extrabold' : 'text-h3'
                        }`}
                      >
                        {resource.title}
                      </h3>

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
      </div>
    </Section>
  );
};
