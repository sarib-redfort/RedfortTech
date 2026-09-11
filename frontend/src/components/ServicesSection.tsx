import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { useServices } from '../context/ServicesContext';
import { ArrowRight } from 'lucide-react';
import { publicApi } from '../utils/axios';
import { extractData, extractLead, extractListItems, str, strList } from '../utils/api';
import { LucideIcon } from './LucideIcon';
import {
  Section,
  SectionHeading,
  gridColsClass,
  lastCellSpanClass,
  GRID_WALL,
  GRID_CELL,
} from './Section';

interface ServiceCard {
  id: string;
  title: string;
  iconName: string;
  categories: string[];
  lead: string;
  /** The roles staffed by this practice, taken from the CMS list. */
  roles: string[];
  content: string;
}

const mapService = (item: Record<string, unknown>): ServiceCard => {
  const content = str(item.content);
  return {
    id: str(item.id),
    title: str(item.title),
    iconName: str(item.icon) || 'Cpu',
    categories: strList(item.categories),
    lead: extractLead(content),
    roles: extractListItems(content),
    content,
  };
};

export const ServicesSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();
  const { setServices } = useServices();
  const [services, setServicesList] = useState<ServiceCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const sectionData = cmsData.homepage.services;

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/services')
      .then((response) => {
        if (cancelled) return;
        const mapped = extractData(response.data)
          .filter((s) => s.isActive !== false)
          .map(mapService);
        setServicesList(mapped);
        // The cached objects keep `content`, so a detail page opened from here
        // still has a body to render.
        setServices(mapped as never);
      })
      .catch(() => {
        if (!cancelled) setServicesList([]);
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
    <Section id="services-section" surface="paper" divided aria-labelledby="services-heading">
      <div ref={sectionRef}>
        <SectionHeading
          id="services-heading"
          heading={sectionData.heading}
          description={sectionData.description}
          action={
            <Link href="/services" className="rf-link">
              All services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {isLoading ? (
          <div className={`mt-12 ${GRID_WALL} sm:grid-cols-2 lg:grid-cols-3`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`${GRID_CELL} min-h-64 p-7`}>
                <div className="h-6 w-6 rounded-xs bg-paper-deep" />
                <div className="mt-6 h-5 w-2/3 rounded-xs bg-paper-deep" />
                <div className="mt-4 space-y-2">
                  <div className="h-3 w-full rounded-xs bg-paper-deep" />
                  <div className="h-3 w-5/6 rounded-xs bg-paper-deep" />
                </div>
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <p className="mt-12 text-ink-muted">
            Services will appear here once they are published in the CMS.
          </p>
        ) : (
          /* One hairline grid: the 1px gap is the divider, so the practices read
             as blocks in a single wall rather than separate floating cards. */
          <ul
            data-reveal-group
            className={`mt-12 ${GRID_WALL} ${gridColsClass(
              services.length,
              3
            )}`}
          >
            {services.map((service, index) => (
              <li
                key={service.id}
                className={`${GRID_CELL} ${
                  index === services.length - 1 ? lastCellSpanClass(services.length, 3) : ''
                }`}
              >
                <Link
                  href={`/services/${service.id}`}
                  className="group flex h-full flex-col p-7 transition-colors duration-200 hover:bg-paper"
                >
                  <div className="flex items-start justify-between gap-4">
                    <LucideIcon
                      name={service.iconName}
                      className="h-6 w-6 shrink-0 text-brand-red"
                    />
                    {service.categories.length > 0 && (
                      <span className="text-micro text-ink-subtle">{service.categories[0]}</span>
                    )}
                  </div>

                  <h3 className="mt-6 text-h3 font-bold text-ink">{service.title}</h3>

                  {service.lead && (
                    <p className="mt-3 text-small text-ink-muted">{service.lead}</p>
                  )}

                  {service.roles.length > 0 && (
                    <p className="mt-4 text-micro text-ink-subtle">
                      {service.roles.length} roles
                    </p>
                  )}

                  <span className="mt-auto inline-flex items-center gap-2 pt-6 text-small font-semibold text-ink">
                    Hire for this
                    <ArrowRight
                      className="h-4 w-4 text-brand-red transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
};
