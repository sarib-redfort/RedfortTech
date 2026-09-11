import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { FAQSection } from '../components/FAQSection';
import { publicApi } from '../utils/axios';
import { extractData, extractOne, getTextPreview, str } from '../utils/api';
import { PageHeader, Section, soloFeature } from '../components/Section';

interface CaseStudy {
  id: string;
  title: string;
  image: string;
  role: string;
  summary: string;
}

export const CaseStudiesPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);

  const { cmsData } = useCMS();
  const [pageData, setPageData] = useState(cmsData.caseStudiesPage);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      // Page heading, from the case-studies page record.
      try {
        const pageResponse = await publicApi.get('/public/case-studies/page');
        if (!cancelled) {
          const record = extractOne(pageResponse.data);
          if (record) {
            setPageData({
              heading: str(record.title) || cmsData.caseStudiesPage.heading,
              description: str(record.description) || cmsData.caseStudiesPage.description,
            });
          }
        }
      } catch {
        /* A 404 just means the page record has not been created yet. */
      }

      try {
        const response = await publicApi.get('/public/case-studies');
        if (!cancelled) {
          setCaseStudies(
            extractData(response.data).map((item) => ({
              id: str(item.id),
              title: str(item.title),
              image: str(item.image),
              role: str(item.role),
              summary: getTextPreview(str(item.content), 180),
            }))
          );
        }
      } catch {
        if (!cancelled) setCaseStudies([]);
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

  const isSolo = caseStudies.length === 1;
  const solo = soloFeature(isSolo);

  return (
    <div id="case-studies-page" ref={containerRef}>
      <PageHeader heading={pageData.heading} description={pageData.description} />

      <Section surface="paper">
        {isLoading ? (
          <div className="grid gap-10 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-16/10 rounded-sm bg-paper-deep" />
                <div className="mt-4 h-6 w-2/3 rounded-xs bg-paper-deep" />
              </div>
            ))}
          </div>
        ) : caseStudies.length === 0 ? (
          <p className="text-ink-muted">
            Case studies will appear here once they are published in the CMS.
          </p>
        ) : (
          <ul
            data-reveal-group
            className={`grid gap-12 ${isSolo ? '' : 'sm:grid-cols-2'}`}
          >
            {caseStudies.map((study) => (
              <li key={study.id}>
                <article>
                  <Link
                    href={`/case-studies/${study.id}`}
                    className={`group ${solo.link}`}
                  >
                    {study.image && (
                      <img
                        src={study.image}
                        alt=""
                        width={1000}
                        height={625}
                        loading="lazy"
                        decoding="async"
                        className={`aspect-16/10 w-full rounded-sm border border-line object-cover ${solo.media}`}
                      />
                    )}

                    <div className={solo.body}>
                      <h2
                        className={`${
                          isSolo ? 'text-h2 font-extrabold' : 'mt-5 text-h3 font-bold'
                        } text-ink group-hover:text-brand-red`}
                      >
                        {study.title}
                      </h2>

                      {study.role && (
                        <p className="mt-1.5 text-micro text-ink-subtle">{study.role}</p>
                      )}

                      {study.summary && (
                        <p className="mt-3 text-small text-ink-muted">{study.summary}</p>
                      )}

                      <span className="mt-4 inline-flex items-center gap-2 text-small font-semibold text-ink">
                        Read case study
                        <ArrowRight
                          className="h-4 w-4 text-brand-red transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <FAQSection section="case-studies" />
    </div>
  );
};
