import React, { useEffect, useRef, useState } from 'react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, str } from '../utils/api';
import { LucideIcon } from './LucideIcon';
import { Section, SectionHeading } from './Section';

interface Pillar {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export const WhyChooseUs: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();

  const sectionData = cmsData.homepage.whyChooseUs;

  // Fetched from the public endpoint; the context value is only a fallback.
  const [pillars, setPillars] = useState<Pillar[]>(
    (cmsData.whyChooseUsCards || []) as Pillar[]
  );

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/why-choose-us')
      .then((response) => {
        if (cancelled) return;
        const mapped = extractData(response.data).map((item) => ({
          id: str(item.id),
          icon: str(item.icon) || 'ShieldCheck',
          title: str(item.title),
          description: str(item.description),
        }));
        if (mapped.length > 0) setPillars(mapped);
      })
      .catch(() => {
        /* Keep whatever is already in context. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (pillars.length === 0) return null;

  return (
    <Section id="why-choose-us-section" surface="white" divided aria-labelledby="why-heading">
      <div ref={sectionRef}>
        <SectionHeading
          id="why-heading"
          heading={sectionData.heading}
          description={sectionData.description}
        />

        {/* The counter fields that used to sit beside these pillars held
            placeholder values (including an uptime SLA, which is not a
            staffing measure). Catalogue figures are shown in the band near the
            top of the page instead, where they are counted from live records. */}
        <ul data-reveal-group className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((pillar) => (
            <li key={pillar.id || pillar.title}>
              <LucideIcon name={pillar.icon} className="h-6 w-6 text-brand-red" />
              <h3 className="mt-4 text-h4 font-bold text-ink">{pillar.title}</h3>
              <p className="mt-2 text-small text-ink-muted">{pillar.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
};
