import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, str, strList } from '../utils/api';
import {
  Section,
  SectionHeading,
  gridColsClass,
  lastCellSpanClass,
  GRID_WALL,
  GRID_CELL,
} from './Section';

interface Model {
  id: string;
  title: string;
  badge: string;
  description: string;
  bestFor: string;
  deliverables: string[];
  keyBenefit: string;
  idealTeamSize: string;
  pricingStructure: string;
}

export const EngagementModels: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();

  const sectionData = cmsData.homepage.engagementModels;

  // Fetched from the public endpoint so the CMS drives this section; the
  // context value is only a fallback.
  const [models, setModels] = useState<Model[]>(
    (cmsData.engagementModelsCards || []) as Model[]
  );

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/engagement-models')
      .then((response) => {
        if (cancelled) return;
        const mapped = extractData(response.data).map((item) => ({
          id: str(item.id),
          title: str(item.title),
          badge: str(item.badge),
          description: str(item.description),
          bestFor: str(item.bestFor),
          deliverables: strList(item.deliverables),
          keyBenefit: str(item.keyBenefit),
          idealTeamSize: str(item.idealTeamSize),
          pricingStructure: str(item.pricingStructure),
        }));
        if (mapped.length > 0) setModels(mapped);
      })
      .catch(() => {
        /* Keep whatever is already in context. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (models.length === 0) return null;

  return (
    <Section
      id="engagement-models-section"
      surface="paper"
      aria-labelledby="engagement-heading"
    >
      <div ref={sectionRef}>
        <SectionHeading
          id="engagement-heading"
          heading={sectionData.heading}
          description={sectionData.description}
        />

        <ul
          data-reveal-group
          className={`mt-12 ${GRID_WALL} ${gridColsClass(models.length, 3)}`}
        >
          {models.map((model, index) => (
            <li
              key={model.id || model.title}
              className={`${GRID_CELL} flex flex-col p-7 ${
                index === models.length - 1 ? lastCellSpanClass(models.length, 3) : ''
              }`}
            >
              {/* The badge sits above the title: badge text is CMS-authored and
                  can be long, which would otherwise squeeze the heading. */}
              {model.badge && (
                <p className="mb-3 text-micro font-semibold text-brand-red">{model.badge}</p>
              )}
              <h3 className="text-h3 font-bold text-ink">{model.title}</h3>

              {model.description && (
                <p className="mt-3 text-small text-ink-muted">{model.description}</p>
              )}

              {model.deliverables.length > 0 && (
                <ul className="mt-5 space-y-2">
                  {model.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-small text-ink">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-brand-red"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Commercial detail as a definition list — it is labelled data,
                  not decoration. */}
              {(model.bestFor || model.idealTeamSize || model.pricingStructure) && (
                <dl className="mt-6 space-y-2 border-t border-line pt-5 text-micro">
                  {model.bestFor && (
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-ink-subtle">Best for</dt>
                      <dd className="text-ink">{model.bestFor}</dd>
                    </div>
                  )}
                  {model.idealTeamSize && (
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-ink-subtle">Team size</dt>
                      <dd className="text-ink">{model.idealTeamSize}</dd>
                    </div>
                  )}
                  {model.pricingStructure && (
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-ink-subtle">Pricing</dt>
                      <dd className="text-ink">{model.pricingStructure}</dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Pushed to the bottom so the buttons line up across cards
                  whose content differs in length. */}
              <div className="mt-auto pt-6">
                <Link href="/contact" className="rf-btn rf-btn-secondary w-full">
                  Discuss this model
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
};
