import React from 'react';
import { COMPANY, media } from '../config';
import { IT_INFRA, PARTNERS, QNAP } from '../content';
import { useSeo } from '../seo';
import { BG, BandHeading, Divider, DotGrid, LogoMarquee, PageHero } from '../ui';

export const ItInfraPage: React.FC = () => {
  useSeo({
    title: 'GSA Advantage Office Supplies | Enterprise IT Operations',
    description:
      'GSA Advantage office supplies and enterprise IT operations solutions to boost productivity and efficiency for businesses and government agencies.',
  });

  return (
    <>
      <PageHero
        variant="split"
        slides={['2019/04/OurProcessTitle-e1720126806593.png']}
        lines={IT_INFRA.heroLines as [string, string]}
        intro={IT_INFRA.intro}
        backdrop="#2c2e3d"
        overlay={0.35}
        eyebrow="GSA MAS contract holder"
        waveTo={BG.white}
      />

      <section className="relative overflow-hidden py-16 md:py-24" aria-labelledby="waiting">
        <DotGrid className="-left-6 bottom-8 text-site-red/40" />
        <div className="site-container grid items-center gap-12 lg:grid-cols-[3fr_2fr]">
          <div>
            <h2 id="waiting" className="site-h2 !text-site-navy">
              {IT_INFRA.waitingHeading}
            </h2>
            <span className="site-rule mt-5" aria-hidden="true" />
            <p className="mt-6 text-lg leading-relaxed">{IT_INFRA.waiting}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="/our-products/" className="site-btn site-btn-solid">
                Browse the catalog
              </a>
              <a href="/request-quote/" className="site-btn">
                Request a quote
              </a>
            </div>
          </div>
          {/* IT-02: GSA block */}
          <div className="flex flex-col items-center border border-site-line bg-site-gray p-8 text-center">
            <img src={media('2024/07/gsa-1-1.png')} alt="GSA" loading="lazy" className="h-24 w-auto" />
            <p className="mt-6 text-lg font-semibold text-site-ink">{COMPANY.legalName} is proud to be a contract holder of GSA.</p>
            <p className="mt-3 font-mont text-sm font-bold uppercase tracking-wider text-site-ink">
              RedFort’s GSA MAS: <span className="text-[#b01316]">{COMPANY.gsaMas}</span>
            </p>
          </div>
        </div>
      </section>

      <Divider from={BG.white} to={BG.band} variant="angle" />
      <section aria-labelledby="partners">
        <BandHeading id="partners" title="Who We Work With" />
        <LogoMarquee partners={[...PARTNERS, QNAP]} />
      </section>

      <Divider from={BG.white} to={BG.gray} variant="wave" flip />
      <section className="bg-site-gray py-16 md:py-24" aria-labelledby="gsa-contracts">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 id="gsa-contracts" className="font-mont text-2xl font-bold uppercase leading-snug tracking-wide !text-site-navy md:text-3xl">
              {IT_INFRA.gsaHeading}
            </h2>
            <p className="mt-6 text-lg leading-relaxed">{IT_INFRA.gsa}</p>
            {/* Defect 8: the Contact Us button now has a destination. */}
            <a href="/contact/" className="site-btn site-btn-red mt-8">
              Contact us
            </a>
          </div>
          <img src={media('2020/08/line_chart.jpg')} alt="" loading="lazy" className="w-full shadow-lg" />
        </div>
      </section>

      <Divider from={BG.gray} to={BG.band} variant="angle" flip />
      <section className="bg-site-band py-16 text-white md:py-24" aria-labelledby="services-solutions">
        <div className="site-container">
          <p className="font-mont text-lg font-bold text-site-red">Services and Solutions</p>
          <h2 id="services-solutions" className="site-h2 mt-2 !text-white">
            What we deliver
          </h2>
          <ol className="mt-12 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {IT_INFRA.services.map((s, i) => (
              <li key={s.title} className="bg-site-band p-8 transition-colors duration-300 hover:bg-[#38373e]">
                <span aria-hidden="true" className="font-mont text-6xl font-bold text-[#de181b]">
                  {String(i + 1).padStart(2, '0')}.
                </span>
                <h3 className="mt-4 font-mont text-xl font-normal !text-white">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-white/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Divider from={BG.band} to={BG.gray} variant="wave" />
    </>
  );
};
