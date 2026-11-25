import React from 'react';
import { COMPANY, media } from '../config';
import { IT_INFRA, PARTNERS, QNAP } from '../content';
import { useSeo } from '../seo';
import { Arrow, CtaBand, Edge, LogoMarquee, PageHero, RevealImage, SectionHeader } from '../ui';

export const ItInfraPage: React.FC = () => {
  useSeo({
    title: 'GSA Advantage Office Supplies | Enterprise IT Operations',
    description:
      'GSA Advantage office supplies and enterprise IT operations solutions to boost productivity and efficiency for businesses and government agencies.',
  });

  return (
    <>
      <PageHero
        slides={['2025/09/infra-blog-2048x1452-1.jpeg']}
        lines={IT_INFRA.heroLines as [string, string]}
        long
        scene
        intro={IT_INFRA.intro}
        eyebrow="GSA MAS contract holder"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Solutions' }, { label: 'IT Infra & Office Supplies' }]}
        actions={
          <>
            <a href="/our-products/" className="site-btn site-btn-primary">
              Browse the catalog <Arrow />
            </a>
            <a href="/request-quote/" className="site-btn site-btn-outline">
              Request a quote
            </a>
          </>
        }
      />

      <section className="site-light relative py-24 lg:py-32" aria-labelledby="waiting">
        <Edge color="white" />
        <div className="site-container grid items-center gap-14 lg:grid-cols-[3fr_2fr] lg:gap-24">
          <SectionHeader title={IT_INFRA.waitingHeading} intro={IT_INFRA.waiting} id="waiting" />
          {/* IT-02: GSA block */}
          <div data-fade="0.2" className="border-t-2 border-site-red bg-site-paper p-10 text-center">
            <img src={media('2024/07/gsa-1-1.png')} alt="GSA" loading="lazy" className="mx-auto h-20 w-auto mix-blend-multiply" />
            <p className="mt-7 text-lg font-semibold text-s-strong">{COMPANY.legalName} is proud to be a contract holder of GSA.</p>
            <p className="mt-6 text-sm text-s-muted">RedFort’s GSA MAS</p>
            <p className="mt-1 font-display text-3xl font-bold tracking-tight text-s-strong">{COMPANY.gsaMas}</p>
          </div>
        </div>
      </section>

      <section className="site-dark relative py-24 lg:py-32" aria-labelledby="services-solutions">
        <Edge color="dark" flip />
        <div className="site-container">
          <SectionHeader eyebrow="Services and Solutions" title="What we deliver" id="services-solutions" />
          <ul data-stagger="" className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {IT_INFRA.services.map((s) => (
              <li key={s.title} className="border-t border-s-line-strong pt-8">
                <h3 className="font-display text-xl font-bold text-s-strong">{s.title}</h3>
                <p className="mt-4 leading-relaxed text-s-muted">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="site-light relative py-24 lg:py-32" aria-labelledby="gsa-contracts">
        <Edge color="white" />
        <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <SectionHeader title={IT_INFRA.gsaHeading} id="gsa-contracts" />
            <p data-fade="0.15" className="site-lead mt-8">
              {IT_INFRA.gsa}
            </p>
            {/* Defect 8: the Contact Us button has a destination. */}
            <a data-fade="0.25" href="/contact/" className="site-btn site-btn-dark mt-10">
              Contact us <Arrow />
            </a>
          </div>
          <RevealImage src="2020/08/line_chart.jpg" alt="" ratio="aspect-[4/3]" />
        </div>
      </section>

      <section className="site-paper relative py-24 lg:py-28" aria-labelledby="partners">
        <Edge color="paper" flip />
        <div className="site-container">
          <SectionHeader eyebrow="Partners" title="Who We Work With" id="partners" />
        </div>
        <div className="mt-14 border-y border-s-line">
          <LogoMarquee partners={[...PARTNERS, QNAP]} />
        </div>
      </section>

      <CtaBand id="infra-cta" title="Ready to talk about your agency’s needs?" />
    </>
  );
};
