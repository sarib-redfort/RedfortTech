import React, { useRef, useEffect, useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { FAQSection } from '../components/FAQSection';
import { publicApi } from '../utils/axios';
import { extractData, extractOne, str } from '../utils/api';
import {
  PageHeader,
  Section,
  SectionHeading,
  gridColsClass,
  lastCellSpanClass,
  GRID_WALL,
  GRID_CELL,
} from '../components/Section';

interface AboutCard {
  id: string;
  heading: string;
  description: string;
  image: string;
}

export const AboutPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);

  const { cmsData } = useCMS();
  const [aboutPage, setAboutPage] = useState(cmsData.aboutPage);
  const [aboutCards, setAboutCards] = useState<AboutCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const pageResponse = await publicApi.get('/public/about-page');
        if (!cancelled) {
          const record = extractOne(pageResponse.data);
          if (record) {
            setAboutPage({
              heading: str(record.aboutHeading) || cmsData.aboutPage.heading,
              description: str(record.aboutDescription) || cmsData.aboutPage.description,
              missionHeading: str(record.missionHeading) || cmsData.aboutPage.missionHeading,
              missionDescription:
                str(record.missionDescription) || cmsData.aboutPage.missionDescription,
              missionImage: str(record.image) || cmsData.aboutPage.missionImage,
            });
          }
        }
      } catch {
        /* Fall back to the CMS context defaults. */
      }

      try {
        const cardsResponse = await publicApi.get('/public/about-cards');
        if (!cancelled) {
          const mapped = extractData(cardsResponse.data)
            .map((card) => ({
              id: str(card.id),
              heading: str(card.heading),
              description: str(card.description),
              image: str(card.image),
              displayOrder: typeof card.displayOrder === 'number' ? card.displayOrder : 0,
            }))
            .sort((a, b) => a.displayOrder - b.displayOrder);
          setAboutCards(mapped);
        }
      } catch {
        if (!cancelled) setAboutCards([]);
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
    <div id="about-page" ref={containerRef}>
      <PageHeader heading={aboutPage.heading} description={aboutPage.description} />

      {/* Mission */}
      {(aboutPage.missionHeading || aboutPage.missionDescription) && (
        <Section surface="white">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
            {aboutPage.missionImage && (
              <div className="lg:col-span-5 lg:order-2">
                <img
                  src={aboutPage.missionImage}
                  alt=""
                  width={1000}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="aspect-4/3 w-full rounded-sm border border-line object-cover"
                />
              </div>
            )}

            <div className={aboutPage.missionImage ? 'lg:col-span-7 lg:order-1' : 'lg:col-span-12'}>
              <div className="rf-section-head">
                <h2 className="text-h2 font-extrabold text-ink">{aboutPage.missionHeading}</h2>
              </div>
              {aboutPage.missionDescription && (
                <p className="rf-measure mt-6 text-lead text-ink-muted">
                  {aboutPage.missionDescription}
                </p>
              )}
            </div>
          </div>
        </Section>
      )}

      {/* Team / value cards */}
      {(isLoading || aboutCards.length > 0) && (
        <Section surface="paper" divided>
          <SectionHeading heading="The people behind the work" />

          {isLoading ? (
            <div className={`mt-12 ${GRID_WALL} sm:grid-cols-2 lg:grid-cols-3`}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className={`${GRID_CELL} min-h-48 p-7`}>
                  <div className="size-16 rounded-sm bg-paper-deep" />
                  <div className="mt-4 h-5 w-2/3 rounded-xs bg-paper-deep" />
                </div>
              ))}
            </div>
          ) : (
            <ul
              data-reveal-group
              className={`mt-12 ${GRID_WALL} ${gridColsClass(
                aboutCards.length,
                3
              )}`}
            >
              {aboutCards.map((card, index) => (
                <li
                  key={card.id}
                  className={`${GRID_CELL} p-7 ${
                    index === aboutCards.length - 1
                      ? lastCellSpanClass(aboutCards.length, 3)
                      : ''
                  }`}
                >
                  {card.image && (
                    <img
                      src={card.image}
                      alt=""
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      className="size-16 rounded-sm border border-line object-cover"
                    />
                  )}
                  <h3 className="mt-4 text-h4 font-bold text-ink">{card.heading}</h3>
                  {card.description && (
                    <p className="mt-2 text-small text-ink-muted">{card.description}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>
      )}

      <FAQSection section="about" />
    </div>
  );
};
