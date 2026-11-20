import React from 'react';
import { COMPANY, formatDate, media } from '../config';
import { HOME, PARTNERS } from '../content';
import { LISTED_POSTS, POST_CATEGORIES } from '../data';
import { useSeo } from '../seo';
import { BG, BandHeading, Divider, DotGrid, ExtLinkProps, LogoMarquee, PageHero, SectionHeading } from '../ui';

export const PostCard: React.FC<{ post: (typeof LISTED_POSTS)[number]; headingLevel?: 'h2' | 'h3' }> = ({
  post,
  headingLevel: H = 'h3',
}) => {
  const href = `/${post.slug}/`;
  const cat = post.categories[0];
  return (
    <article className="group relative flex flex-col overflow-hidden border border-site-line bg-white transition-shadow hover:shadow-lg">
      <div className="aspect-[16/10] overflow-hidden bg-site-gray">
        {post.image ? (
          <img
            src={media(post.image)}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-site-header p-6">
            <img src={media(COMPANY.logoLight)} alt="" className="h-10 w-auto opacity-80" loading="lazy" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {/* Defect 13: real date + category instead of an empty "By" and "0 0". */}
        <p className="font-mont text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-site-muted">
          {cat && <span className="text-[#b01316]">{POST_CATEGORIES[cat] ?? cat}</span>}
          {cat && <span aria-hidden="true"> · </span>}
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </p>
        <H className="mt-2 font-mont text-base font-bold leading-snug text-site-ink">
          <a href={href} className="after:absolute after:inset-0 after:content-[''] group-hover:text-[#b01316]">
            {post.title}
          </a>
        </H>
        {post.excerpt && <p className="mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-site-muted">{post.excerpt}</p>}
        <span aria-hidden="true" className="mt-auto pt-5 font-mont text-xs font-bold uppercase tracking-wider text-site-ink">
          Read more →
        </span>
      </div>
    </article>
  );
};

export const HomePage: React.FC = () => {
  useSeo({
    title: 'RedFort Tech | Federal Contracting Services | IT Services',
    description:
      'RedFort Technologies offers expert cybersecurity solutions and IT services. Protect your business with advanced security and innovative IT support.',
    image: media(HOME.heroSlides[0]),
  });

  const latest = LISTED_POSTS.slice(0, 3);

  return (
    <>
      <PageHero
        variant="red"
        slides={HOME.heroSlides}
        lines={HOME.heroLines as [string, string]}
        size="tall"
        eyebrow={`RedFort Technologies · GSA MAS ${COMPANY.gsaMas}`}
        actions={
          <>
            <a href="/about-us/" className="site-btn site-btn-red">
              Who we are
            </a>
            <a href="/contact/" className="site-btn site-btn-light">
              Contact us
            </a>
          </>
        }
        overlapped
        waveTo={BG.gray}
      />

      {/* HM-02: four service cards overlapping the hero */}
      {/* Pulled up over the hero; the background stays transparent for the overlapping band. */}
      <section
        aria-label="What we offer"
        className="relative z-10 -mt-20 bg-[linear-gradient(transparent_5rem,var(--color-site-gray)_5rem)] pb-16 lg:-mt-28 lg:bg-[linear-gradient(transparent_7rem,var(--color-site-gray)_7rem)]"
      >
        <div className="site-container">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOME.cards.map((c) => (
              <li key={c.title} className="group relative flex flex-col bg-white shadow-xl transition-transform duration-300 hover:-translate-y-1.5">
                <div className="aspect-[16/10] overflow-hidden bg-site-gray">
                  <img src={media(c.image)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col items-center px-6 pb-8 pt-6 text-center">
                  <h2 className="flex min-h-[2.75rem] items-center font-mont text-sm font-bold uppercase tracking-[0.08em] text-site-ink">{c.title}</h2>
                  <p className="mb-6 mt-3 text-[0.9375rem] leading-relaxed text-site-muted">{c.text}</p>
                  <a
                    href={c.href}
                    {...ExtLinkProps(c.href)}
                    className="site-btn mt-auto w-full !min-h-10 !px-3 after:absolute after:inset-0 after:content-['']"
                  >
                    <span className="mt-0">{c.cta}</span>
                    <span className="sr-only">: {c.title}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Divider from={BG.gray} to={BG.red} variant="wave" />
      {/* HM-03: Who we are */}
      <section className="relative overflow-hidden bg-site-red py-16 text-center md:py-20" aria-labelledby="who-we-are">
        <div className="site-container max-w-4xl">
          <h2 id="who-we-are" className="site-h2 !text-white">
            Who We Are
          </h2>
          <span className="site-rule mx-auto mt-5 !bg-white" aria-hidden="true" />
          <p className="mt-8 text-lg leading-relaxed text-white/90">{HOME.whoWeAre}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="/about-us/" className="site-btn site-btn-light">
              Learn more
              <span className="sr-only"> about RedFort Tech</span>
            </a>
            <a
              href={media(COMPANY.capabilityStatement)}
              target="_blank"
              rel="noopener noreferrer"
              className="site-btn site-btn-light"
            >
              Capability Statement
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>

      <Divider from={BG.red} to={BG.white} variant="angle" flip />
      {/* HM-04: What we do */}
      <section className="relative overflow-hidden py-16 md:py-24" aria-labelledby="what-we-do">
        <DotGrid className="-right-6 top-10 text-site-red/40" />
        <div className="site-container">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <h2 id="what-we-do" className="site-h2">
                What We Do
              </h2>
              <span className="site-rule mt-5" aria-hidden="true" />
              <p className="mt-5 font-mont text-xl font-bold text-site-ink">Our Capabilities</p>
            </div>
            <p className="text-lg leading-relaxed">{HOME.whatWeDo}</p>
          </div>
          <ul className="mt-14 grid gap-6 md:grid-cols-3">
            {HOME.capabilities.map((c) => (
              <li key={c.title} className="group relative flex flex-col items-center bg-site-gray px-8 py-12 text-center transition-shadow hover:shadow-lg">
                <img src={media(c.icon)} alt="" loading="lazy" className="h-16 w-16 object-contain" />
                <h3 className="mt-6 font-mont text-base font-bold uppercase tracking-[0.08em] text-site-ink">
                  <a href={c.href} className="after:absolute after:inset-0 after:content-[''] group-hover:text-[#b01316]">
                    {c.title}
                  </a>
                </h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-site-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Divider from={BG.white} to={BG.band} variant="angle" />
      {/* HM-05: Our approach */}
      <section aria-labelledby="our-approach">
        <BandHeading id="our-approach" title="Our Approach" />
        <div className="relative isolate overflow-hidden bg-[#f7f6f4] py-16 md:py-20">
          <img src={media('2024/06/bkg3.png')} alt="" aria-hidden="true" loading="lazy" className="site-redtone absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />
          <ul className="site-container grid gap-6 md:grid-cols-3 md:gap-10">
            {HOME.approach.map((a) => (
              <li key={a.title} className="border-t-4 border-site-red bg-white px-8 py-12 text-center shadow-md transition-transform duration-300 hover:-translate-y-1">
                <h3 className="font-mont text-lg font-bold text-site-ink">{a.title}</h3>
                <p className="mt-4 leading-relaxed">{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Divider from={BG.cream} to={BG.band} variant="curve" line={false} />
      {/* HM-06: Who we work with */}
      <section aria-labelledby="partners">
        <BandHeading id="partners" title="Who We Work With" />
        <div className="bg-white">
          <LogoMarquee partners={PARTNERS} />
        </div>
      </section>

      <Divider from={BG.white} to={BG.gray} variant="wave" flip />
      {/* HM-07: Latest news — newest posts, not a hard-coded set */}
      <section className="relative isolate overflow-hidden bg-site-gray py-16 md:py-24" aria-labelledby="latest-news">
        <img src={media('2024/06/bbbbk-1024x618.png')} alt="" aria-hidden="true" loading="lazy" className="site-redtone absolute -left-20 top-0 -z-10 h-full w-auto opacity-40" />
        <div className="site-container">
          <SectionHeading eyebrow="Catch up with us" title="Latest News" id="latest-news" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {latest.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <a href="/blog/" className="site-btn">
              All news &amp; articles
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
