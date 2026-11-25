import React from 'react';
import { Award, HeartHandshake, Leaf, Lightbulb, ShieldCheck } from 'lucide-react';
import { media } from '../config';
import { ABOUT } from '../content';
import { useSeo } from '../seo';
import { Arrow, CtaBand, Edge, PageHero, RevealImage, SectionHeader } from '../ui';

const VALUE_ICONS = [ShieldCheck, Lightbulb, Leaf, Award, HeartHandshake];

/** "Your Trusted Cybersecurity and Staffing Partner" → white first half, red second half. */
const splitTitle = (t: string): [string, string] | [string] => {
  const i = t.indexOf(' and ');
  return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : [t];
};

export const AboutPage: React.FC = () => {
  useSeo({
    title: 'About us - RedFort Tech',
    // Defect 15: the source description was just "OUR STORY".
    description:
      'Founded in Virginia in 2018, RedFort Tech provides cybersecurity services, IT training and staffing solutions to federal agencies and organizations.',
    image: media(ABOUT.heroSlides[0]),
  });

  return (
    <>
      <PageHero
        size="tall"
        scene
        slides={ABOUT.heroSlides}
        lines={splitTitle(ABOUT.heroTitle)}
        eyebrow="About RedFort Tech"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About us' }]}
        actions={
          <>
            <a href="/contact/" className="site-btn site-btn-primary">
              Contact us <Arrow />
            </a>
            <a href="/request-quote/" className="site-btn site-btn-outline">
              Request a quote
            </a>
          </>
        }
      />

      <section className="site-light relative py-24 lg:py-32" aria-labelledby="our-story">
        <Edge color="white" />
        <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <SectionHeader eyebrow="Since 2018" title="Our Story" id="our-story" />
            <div data-fade="0.15" className="mt-8 space-y-5">
              {ABOUT.story.map((p, i) => (
                <p key={i} className="leading-relaxed" dangerouslySetInnerHTML={{ __html: p }} />
              ))}
            </div>
          </div>
          <RevealImage src={ABOUT.storyImage} alt="RedFort Technologies office sign" ratio="aspect-[4/3]" />
        </div>
      </section>

      {/* AB-03 / defect 14: values as real content */}
      <section className="site-paper relative py-24 lg:py-32" aria-labelledby="core-values">
        <Edge color="paper" flip />
        <div className="site-container">
          <SectionHeader title="Core Values" id="core-values" />
          <ul data-stagger="" className="mt-14 grid border-t border-s-line sm:grid-cols-2 lg:grid-cols-5">
            {ABOUT.values.map((v, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <li key={v.title} className="border-b border-s-line py-8 sm:pr-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
                  <Icon className="h-8 w-8 text-site-red" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-6 font-display text-lg font-bold text-s-strong">{v.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-snug text-s-muted">{v.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="site-light relative py-24 lg:py-32" aria-labelledby="our-mission">
        <Edge color="white" />
        <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <RevealImage src={ABOUT.missionImage} alt="Monument in Richmond, Virginia" ratio="aspect-[4/3]" className="lg:order-1" />
          <div className="lg:order-2">
            <SectionHeader eyebrow="Mission" title="Our Mission" id="our-mission" />
            <div data-fade="0.15" className="mt-8 space-y-5">
              {ABOUT.mission.map((p, i) => (
                <p key={i} className="leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="site-dark relative py-24 lg:py-32" aria-labelledby="our-vision">
        <Edge color="dark" flip />
        <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <SectionHeader eyebrow="Vision" title="Our Vision" id="our-vision" />
            <p data-fade="0.15" data-words="scrub" className="mt-8 font-serif text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] leading-[1.25] text-white [&_strong]:font-normal [&_strong]:text-site-red" dangerouslySetInnerHTML={{ __html: ABOUT.vision }} />
          </div>
          <RevealImage src={ABOUT.visionImage} alt="Ceremony at the Virginia State Capitol" ratio="aspect-[4/3]" />
        </div>
      </section>

      {/* AB-06: Get in touch — with an actual action */}
      <CtaBand
        id="get-in-touch"
        title="Get In Touch"
        text={ABOUT.getInTouch}
        actions={
          <>
            <a href="/contact/" className="site-btn site-btn-light">
              Contact us <Arrow />
            </a>
            <a href="/request-quote/" className="site-btn site-btn-outline !border-white !text-white hover:!text-site-red">
              Request a quote
            </a>
          </>
        }
      />
    </>
  );
};
