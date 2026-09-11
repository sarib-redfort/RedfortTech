import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, getTextPreview, str } from '../utils/api';
import { Section, SectionHeading, soloFeature } from './Section';

interface CaseStudyCard {
  id: string;
  title: string;
  image: string;
  role: string;
  summary: string;
}

export const CaseStudiesSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();
  const [studies, setStudies] = useState<CaseStudyCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const sectionData = cmsData.homepage.caseStudies;

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/case-studies')
      .then((response) => {
        if (cancelled) return;
        setStudies(
          extractData(response.data).map((item) => ({
            id: str(item.id),
            title: str(item.title),
            image: str(item.image),
            role: str(item.role),
            summary: getTextPreview(str(item.content), 130),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setStudies([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!isLoading && studies.length === 0) return null;

  // The first study is given more room; the rest follow in a row. This gives
  // the section a focal point instead of three identical tiles.
  const [lead, ...rest] = studies;
  // A single study in a two-column layout leaves half the section empty, so it
  // is laid out across the full width instead.
  const isSolo = studies.length === 1;
  const solo = soloFeature(isSolo);

  return (
    <Section id="case-studies-section" surface="paper" aria-labelledby="case-studies-heading">
      <div ref={sectionRef}>
        <SectionHeading
          id="case-studies-heading"
          heading={sectionData.heading}
          description={sectionData.description}
          action={
            <Link href="/case-studies" className="rf-link">
              All case studies
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {isLoading ? (
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <div className="aspect-16/10 rounded-sm bg-paper-deep" />
            <div className="aspect-16/10 rounded-sm bg-paper-deep" />
          </div>
        ) : (
          <div
            className={`mt-12 grid gap-10 lg:gap-12 ${isSolo ? '' : 'lg:grid-cols-2'}`}
          >
            {lead && (
              <article>
                <Link
                  href={`/case-studies/${lead.id}`}
                  className={`group ${solo.link}`}
                >
                  {lead.image && (
                    <img
                      src={lead.image}
                      alt=""
                      width={1200}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      className={`aspect-16/10 w-full rounded-sm border border-line object-cover ${solo.media}`}
                    />
                  )}
                  <div className={solo.body}>
                    <h3
                      className={`${
                        isSolo ? '' : 'mt-5'
                      } text-h2 font-extrabold text-ink group-hover:text-brand-red`}
                    >
                      {lead.title}
                    </h3>
                    {lead.role && <p className="mt-2 text-small text-ink-subtle">{lead.role}</p>}
                    {lead.summary && (
                      <p className="rf-measure mt-3 text-body text-ink-muted">{lead.summary}</p>
                    )}
                    <span className="mt-6 inline-flex items-center gap-2 text-small font-semibold text-ink">
                      Read the case study
                      <ArrowRight
                        className="h-4 w-4 text-brand-red transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </article>
            )}

            {rest.length > 0 && (
              <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1 lg:content-start">
                {rest.slice(0, 3).map((study) => (
                  <li key={study.id} className="border-t border-line pt-6 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-6">
                    <Link href={`/case-studies/${study.id}`} className="group flex gap-5">
                      {study.image && (
                        <img
                          src={study.image}
                          alt=""
                          width={200}
                          height={200}
                          loading="lazy"
                          decoding="async"
                          className="hidden size-24 shrink-0 rounded-sm border border-line object-cover sm:block"
                        />
                      )}
                      <div>
                        <h3 className="text-h4 font-bold text-ink group-hover:text-brand-red">
                          {study.title}
                        </h3>
                        {study.role && (
                          <p className="mt-1 text-micro text-ink-subtle">{study.role}</p>
                        )}
                        {study.summary && (
                          <p className="mt-2 text-small text-ink-muted">{study.summary}</p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </Section>
  );
};
