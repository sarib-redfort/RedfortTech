import React, { useEffect, useState } from 'react';
import { publicApi } from '../utils/axios';
import { extractData, extractListItems, str } from '../utils/api';

interface Figure {
  value: number;
  label: string;
}

/**
 * A band of figures describing the catalogue, counted from published CMS
 * records: practices, roles, industries and engagement models.
 *
 * These are derived from the site's own content, so they are always accurate
 * and cannot drift the way hand-entered counters do. Outcome metrics — time to
 * first CV, retention, fill rate — would be stronger still, but those are the
 * company's to supply and are not invented here.
 */
export const CapabilityBand: React.FC = () => {
  const [figures, setFigures] = useState<Figure[]>([]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      publicApi.get('/public/services').catch(() => null),
      publicApi.get('/public/industries').catch(() => null),
      publicApi.get('/public/engagement-models').catch(() => null),
    ])
      .then(([services, industries, models]) => {
        if (cancelled) return;

        const practices = extractData(services?.data).filter((s) => s.isActive !== false);
        const roles = practices.reduce(
          (sum, s) => sum + extractListItems(str(s.content)).length,
          0
        );

        const next: Figure[] = [
          { value: roles, label: 'Roles we staff' },
          { value: practices.length, label: 'Specialist practices' },
          { value: extractData(industries?.data).length, label: 'Industries served' },
          { value: extractData(models?.data).length, label: 'Ways to engage' },
        ].filter((f) => f.value > 0);

        setFigures(next);
      })
      .catch(() => {
        /* Band is supporting detail; the page stands without it. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (figures.length === 0) return null;

  return (
    <section aria-label="Capability at a glance" className="border-b border-line bg-brand-white">
      <div className="rf-container">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {figures.map((figure, i) => (
            <div
              key={figure.label}
              className={`border-line py-8 lg:py-10 ${
                i > 0 ? 'lg:border-l lg:pl-8' : ''
              } ${i % 2 === 1 ? 'border-l pl-6 lg:pl-8' : ''} ${i > 1 ? 'border-t lg:border-t-0' : ''}`}
            >
              <dd className="font-display text-display font-extrabold leading-none text-ink">
                {figure.value}
              </dd>
              <dt className="mt-2 text-small text-ink-muted">{figure.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
