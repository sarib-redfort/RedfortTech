import React from 'react';
import { SOLUTIONS_NAV, media } from '../config';
import type { ServicePage as ServicePageData } from '../content';
import { SOLUTION_ICONS } from '../Header';
import { useSeo } from '../seo';
import { Arrow, CtaBand, Edge, PageHero, PassionBlock, RevealImage, SectionHeader, ServiceIconView } from '../ui';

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

  const href = `/${page.slug}/`;
  const nav = SOLUTIONS_NAV.find((s) => s.href === href);
  const others = SOLUTIONS_NAV.filter((s) => s.href !== href);

  return (
    <>
      <PageHero
        slides={[page.heroImage]}
        lines={page.heroLines}
        long
        scene
        eyebrow={nav?.label ?? 'RedFort Tech'}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Solutions' }, { label: nav?.label ?? page.sectionHeading }]}
        actions={
          <>
            <a href="/contact/" className="site-btn site-btn-primary">
              Contact us <Arrow />
            </a>
            <a href="/it-infra-office-supplies/" className="site-btn site-btn-outline">
              GSA ordering
            </a>
          </>
        }
      />

      {/* Intro */}
      <section className="site-light relative py-24 lg:py-32" aria-labelledby="intro">
        <Edge color="white" />
        <div className="site-container grid gap-10 lg:grid-cols-[5fr_6fr] lg:gap-24">
          <SectionHeader eyebrow="Overview" title={page.introHeading} id="intro" />
          <p data-fade="0.15" data-words="scrub" className="font-serif text-[clamp(1.5rem,1.05rem+1.5vw,2.5rem)] leading-[1.2] tracking-[-0.01em] text-s-strong lg:pt-14">
            {page.intro}
          </p>
        </div>
      </section>

      {/* Service cards: the heading holds while the cards stack on top of each other. */}
      <section className="site-paper relative py-24 lg:py-32" aria-labelledby="services">
        <Edge color="paper" flip />
        <div className="site-container grid gap-12 lg:grid-cols-[5fr_6fr] lg:gap-24">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeader eyebrow="What we deliver" title={page.sectionHeading} id="services" />
          </div>
          <ul className="space-y-6 lg:space-y-[14vh]">
            {page.cards.map((c, i) => (
              <li
                key={c.title}
                data-spotlight=""
                className="group border border-s-line bg-white p-8 shadow-[0_30px_60px_-40px_rgba(19,18,13,.45)] transition-colors duration-300 hover:border-s-line-strong md:p-10 lg:sticky"
                style={{ top: `calc(7.5rem + ${i * 1.75}rem)` }}
              >
                <div className="flex items-start justify-between gap-6">
                  <span className="flex h-14 w-14 items-center justify-center border border-s-line transition-colors duration-300 group-hover:border-site-red group-hover:bg-site-red [&_svg]:transition-colors group-hover:[&_svg]:!text-white">
                    <ServiceIconView name={c.icon} className="h-7 w-7" />
                  </span>
                  <span aria-hidden="true" className="font-condensed text-lg font-semibold text-s-muted">
                    {String(i + 1).padStart(2, '0')} / {String(page.cards.length).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold text-s-strong">{c.title}</h3>
                <p className="mt-4 leading-relaxed text-s-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Body */}
      <section className="site-light relative py-24 lg:py-32" aria-labelledby={page.bodyHeading ? 'body-heading' : undefined}>
        <Edge color="white" />
        <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <RevealImage src={page.image} alt={page.imageAlt} ratio="aspect-[4/3]" />
          <div>
            {page.bodyHeading && (
              <h2 id="body-heading" data-split="" className="site-title mb-8 !text-[clamp(1.75rem,1.3rem+1.6vw,2.75rem)]">
                {page.bodyHeading}
              </h2>
            )}
            <div data-fade="0.1" className="site-prose" dangerouslySetInnerHTML={{ __html: page.body }} />
          </div>
        </div>
      </section>

      <PassionBlock heading={page.passionHeading} html={page.passion} image={page.heroImage} />

      {/* Other solutions */}
      <section className="site-light relative py-24 lg:py-28" aria-labelledby="more-solutions">
        <Edge color="white" flip />
        <div className="site-container">
          <SectionHeader title="More solutions" id="more-solutions" />
          <ul data-stagger="" className="mt-12 border-t border-s-line">
            {others.map((s) => {
              const Icon = SOLUTION_ICONS[s.icon];
              return (
                <li key={s.href} className="border-b border-s-line">
                  <a
                    href={s.href}
                    className="group relative isolate flex items-center gap-6 px-2 py-6 transition-colors before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-site-paper before:transition-transform before:duration-500 before:ease-[cubic-bezier(.22,1,.36,1)] before:content-[''] hover:before:scale-x-100 md:px-4"
                  >
                    <Icon className="h-7 w-7 shrink-0 text-site-red" strokeWidth={1.5} aria-hidden={true} />
                    <span className="flex-1">
                      <span className="block font-display text-xl font-bold text-s-strong transition-transform duration-500 group-hover:translate-x-2 md:text-2xl">{s.label}</span>
                      <span className="mt-1 block text-[0.9375rem] text-s-muted">{s.description}</span>
                    </span>
                    <Arrow className="h-5 w-5 text-s-strong transition-transform duration-500 group-hover:translate-x-1 group-hover:text-site-red" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <CtaBand id="service-cta" title="Ready to talk about your agency’s needs?" />
    </>
  );
};
