import React from 'react';
import { media } from '../config';
import type { ServicePage as ServicePageData } from '../content';
import { useSeo } from '../seo';
import { BG, Divider, DotGrid, PageHero, PassionBlock, ServiceIconView } from '../ui';

/** SEO titles/descriptions from the source pages, kept for rankings (NF-09). */
const SEO: Record<string, { title: string; description: string }> = {
  'security-solutions': {
    title: 'Security Solutions | Cybersecurity Services | Redfort Tech',
    description:
      'Redfort Technologies offers security solutions and cybersecurity services to safeguard businesses. Protect your data with advanced measures.',
  },
  'training-solutions': {
    title: 'Enterprise Technology Consulting | Enterprise Tech Solutions',
    description:
      'Enterprise Technology Consulting offers tailored tech solutions to optimize business operations, drive innovation, and enhance enterprise efficiency.',
  },
  'staffing-solutions': {
    title: 'Staffing Solutions - RedFort Tech',
    description:
      'IT staffing for federal agencies: traditional staffing, temp-to-hire, direct hire and payrolling, backed by RedFort Tech’s own IT training programs.',
  },
  'integration-solutions': {
    title: 'Integration Solutions - RedFort Tech',
    description:
      'Cloud, data and application integration services from RedFort Tech to improve visibility, connectivity and efficiency across your organization.',
  },
  'management-solutions': {
    title: 'Management Solutions - RedFort Tech',
    description:
      'Application management, IT consulting and disaster recovery services from RedFort Tech to keep your organization secure and running.',
  },
};

export const ServicePage: React.FC<{ page: ServicePageData }> = ({ page }) => {
  useSeo({ ...SEO[page.slug], image: media(page.heroImage) });

  const cols = page.cards.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3';

  return (
    <>
      <PageHero variant="split" slides={[page.heroImage]} lines={page.heroLines} size="medium" eyebrow="RedFort Tech" waveTo={BG.gray} />

      {/* Intro */}
      <section className="bg-site-gray py-16 md:py-24" aria-labelledby="intro">
        <div className="site-container max-w-5xl text-center">
          <p className="site-eyebrow">RedFort Tech</p>
          <h2 id="intro" className="site-h2 mt-4 !text-black">
            {page.introHeading}
          </h2>
          <p className="mt-8 font-mont text-base font-normal leading-relaxed text-site-ink md:text-lg">{page.intro}</p>
        </div>
      </section>

      <Divider from={BG.gray} to={BG.white} variant="curve" />
      {/* Service cards */}
      <section className="relative overflow-hidden py-16 md:py-20" aria-labelledby="services">
        <DotGrid className="-right-6 top-8 text-site-red/40" />
        <div className="site-container">
          <h2 id="services" className="site-h2 text-center !text-black">
            {page.sectionHeading}
          </h2>
          <ul className={`mt-12 grid gap-6 ${cols}`}>
            {page.cards.map((c) => (
              <li key={c.title} className="group flex h-full flex-col items-center border border-site-line bg-site-gray px-7 py-12 text-center transition-all duration-300 hover:-translate-y-1 hover:border-site-red hover:bg-white hover:shadow-xl">
                <ServiceIconView name={c.icon} />
                <h3 className="mt-7 font-mont text-base font-bold uppercase tracking-[0.08em] text-site-ink">{c.title}</h3>
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-site-muted">{c.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <img src={media(page.image)} alt={page.imageAlt} loading="lazy" className="w-full shadow-lg" />
            <div>
              {page.bodyHeading && (
                <h2 className="mb-6 font-mont text-xl font-bold uppercase tracking-wide !text-site-navy">{page.bodyHeading}</h2>
              )}
              <div className="site-prose" dangerouslySetInnerHTML={{ __html: page.body }} />
            </div>
          </div>
        </div>
      </section>

      <Divider from={BG.white} to={BG.slate} variant="angle" />
      <PassionBlock heading={page.passionHeading} html={page.passion} />
      <Divider from={BG.slate} to={BG.white} variant="wave" flip />

      <section className="py-14 text-center" aria-label="Next steps">
        <div className="site-container">
          <p className="font-mont text-xl font-bold text-site-ink md:text-2xl">Ready to talk about your agency’s needs?</p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <a href="/contact/" className="site-btn site-btn-solid">
              Contact us
            </a>
            <a href="/it-infra-office-supplies/" className="site-btn">
              GSA ordering
            </a>
          </div>
        </div>
      </section>
      <Divider from={BG.white} to={BG.gray} variant="curve" line={false} />
    </>
  );
};
