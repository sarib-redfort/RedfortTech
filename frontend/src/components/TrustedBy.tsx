import React, { useEffect, useRef, useState } from 'react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, str } from '../utils/api';
import { Section } from './Section';

interface Company {
  id: string;
  companyName: string;
  industrySector: string;
}

export const TrustedBy: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();
  const [companies, setCompanies] = useState<Company[]>([]);

  // The heading for this section is CMS-managed (`homepage.trustedBy`); it was
  // previously hardcoded in this component.
  const sectionData = cmsData.homepage.trustedBy;

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/trusted-companies')
      .then((response) => {
        if (cancelled) return;
        setCompanies(
          extractData(response.data).map((item) => ({
            id: str(item.id) || str(item._id),
            companyName: str(item.companyName),
            industrySector: str(item.industrySector),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setCompanies([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (companies.length === 0) return null;

  return (
    <Section
      id="trusted-by-section"
      surface="white"
      className="py-14! lg:py-16!"
      aria-labelledby="trusted-heading"
    >
      <div ref={sectionRef} className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-16">
        <div className="lg:w-1/3">
          <h2 id="trusted-heading" className="text-h4 font-bold text-ink">
            {sectionData.heading}
          </h2>
          {sectionData.description && (
            <p className="mt-2 text-small text-ink-muted">{sectionData.description}</p>
          )}
        </div>

        {/* Client names set as a typographic row. No logo images are stored in
            the CMS for these records, so the name is the mark. */}
        <ul className="grid flex-1 grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3">
          {companies.map((company) => (
            <li key={company.id || company.companyName}>
              <p className="font-display text-h4 font-bold text-ink">{company.companyName}</p>
              {company.industrySector && (
                <p className="mt-0.5 text-micro text-ink-subtle">{company.industrySector}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
};
