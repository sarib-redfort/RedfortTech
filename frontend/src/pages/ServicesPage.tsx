import React, { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { FAQSection } from '../components/FAQSection';
import { publicApi } from '../utils/axios';
import { extractData, extractOne, extractLead, extractListItems, str, strList } from '../utils/api';
import { LucideIcon } from '../components/LucideIcon';
import {
  PageHeader,
  Section,
  gridColsClass,
  lastCellSpanClass,
  GRID_WALL,
  GRID_CELL,
} from '../components/Section';

interface ServiceCard {
  id: string;
  title: string;
  icon: string;
  image: string;
  categories: string[];
  lead: string;
  roles: string[];
  /** Kept so a detail page opened from this list still has a body. */
  content: string;
}

export const ServicesPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);

  const { cmsData } = useCMS();
  const [servicesPage, setServicesPage] = useState(cmsData.servicesPage);
  const [services, setServicesCards] = useState<ServiceCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      // Page heading and description
      try {
        const pageResponse = await publicApi.get('/public/services/page');
        if (!cancelled) {
          const record = extractOne(pageResponse.data);
          if (record) {
            setServicesPage({
              heading: str(record.title) || cmsData.servicesPage.heading,
              description: str(record.description) || cmsData.servicesPage.description,
            });
          }
        }
      } catch {
        /* Fall back to the CMS context defaults. */
      }

      // Service cards
      try {
        const response = await publicApi.get('/public/services');
        if (!cancelled) {
          const mapped = extractData(response.data)
            .filter((s) => s.isActive !== false)
            .map((s) => ({
              id: str(s.id),
              title: str(s.title),
              icon: str(s.icon) || 'Cpu',
              image: str(s.image),
              categories: strList(s.categories),
              lead: extractLead(str(s.content)),
              roles: extractListItems(str(s.content)),
              content: str(s.content),
            }));
          setServicesCards(mapped);
        }
      } catch {
        if (!cancelled) setServicesCards([]);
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
    <div id="services-page" ref={containerRef}>
      <PageHeader heading={servicesPage.heading} description={servicesPage.description} />

      <Section surface="paper">
        {isLoading ? (
          <div className={`${GRID_WALL} sm:grid-cols-2 lg:grid-cols-3`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`${GRID_CELL} min-h-64 p-7`}>
                <div className="h-6 w-6 rounded-xs bg-paper-deep" />
                <div className="mt-6 h-5 w-2/3 rounded-xs bg-paper-deep" />
                <div className="mt-3 h-4 w-full rounded-xs bg-paper-deep" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <p className="text-ink-muted">
            Services will appear here once they are published in the CMS.
          </p>
        ) : (
          <ul
            data-reveal-group
            className={`${GRID_WALL} ${gridColsClass(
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
                  <LucideIcon name={service.icon} className="h-6 w-6 shrink-0 text-brand-red" />

                  <h2 className="mt-6 text-h3 font-bold text-ink">{service.title}</h2>

                  {service.lead && (
                    <p className="mt-3 text-small text-ink-muted">{service.lead}</p>
                  )}

                  {service.roles.length > 0 && (
                    <ul className="mt-5 space-y-1.5 border-t border-line pt-5">
                      {service.roles.map((role) => (
                        <li key={role} className="flex items-baseline gap-2.5 text-small text-ink">
                          <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-red" />
                          {role}
                        </li>
                      ))}
                    </ul>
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
      </Section>

      <FAQSection section="services" />
    </div>
  );
};
