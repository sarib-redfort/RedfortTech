import React from 'react';
import { Award, HeartHandshake, Leaf, Lightbulb, ShieldCheck } from 'lucide-react';
import { media } from '../config';
import { ABOUT } from '../content';
import { useSeo } from '../seo';
import { BG, Divider, DotGrid, PageHero } from '../ui';

const VALUE_ICONS = [ShieldCheck, Lightbulb, Leaf, Award, HeartHandshake];

const BigHeading: React.FC<{ id: string; children: React.ReactNode; center?: boolean }> = ({ id, children, center }) => (
  <h2
    id={id}
    className={`font-mont text-3xl font-bold uppercase tracking-[0.06em] !text-site-navy md:text-[2.75rem] ${center ? 'text-center' : ''}`}
  >
    {children}
  </h2>
);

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
      <PageHero variant="red" slides={ABOUT.heroSlides} lines={[ABOUT.heroTitle]} size="tall" eyebrow="About RedFort Tech" waveTo={BG.white} />

      <section className="py-16 md:py-24" aria-labelledby="our-story">
        <div className="site-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <BigHeading id="our-story">Our Story</BigHeading>
            {ABOUT.story.map((p, i) => (
              <p key={i} className="mt-6 leading-relaxed [&_strong]:text-site-ink" dangerouslySetInnerHTML={{ __html: p }} />
            ))}
          </div>
          <img src={media(ABOUT.storyImage)} alt="RedFort Technologies office sign" loading="lazy" className="w-full shadow-lg" />
        </div>
      </section>

      <Divider from={BG.white} to={BG.gray} variant="angle" />
      {/* AB-03 / defect 14: values as real content */}
      <section className="bg-site-gray py-16 md:py-24" aria-labelledby="core-values">
        <div className="site-container">
          <BigHeading id="core-values" center>
            Core Values
          </BigHeading>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {ABOUT.values.map((v, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <li key={v.title} className="flex flex-col items-center border-2 border-site-line bg-white px-6 py-10 text-center">
                  <Icon className="h-12 w-12 text-site-red" aria-hidden="true" />
                  <h3 className="mt-5 font-mont text-sm font-bold uppercase tracking-[0.1em] text-site-ink">{v.title}</h3>
                  <p className="mt-2 font-mont text-[0.9375rem] font-medium leading-snug text-site-text">{v.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <Divider from={BG.gray} to={BG.white} variant="wave" flip />
      <section className="relative overflow-hidden py-16 md:py-24" aria-labelledby="our-mission">
        <DotGrid className="-left-6 bottom-6 text-site-red/40" />
        <div className="site-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <img src={media(ABOUT.missionImage)} alt="Monument in Richmond, Virginia" loading="lazy" className="order-2 w-full shadow-lg lg:order-1" />
          <div className="order-1 lg:order-2">
            <BigHeading id="our-mission">Our Mission</BigHeading>
            {ABOUT.mission.map((p, i) => (
              <p key={i} className="mt-6 leading-relaxed">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24" aria-labelledby="our-vision">
        <div className="site-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <BigHeading id="our-vision">Our Vision</BigHeading>
            <p className="mt-6 leading-relaxed [&_strong]:text-site-ink" dangerouslySetInnerHTML={{ __html: ABOUT.vision }} />
          </div>
          <img src={media(ABOUT.visionImage)} alt="Ceremony at the Virginia State Capitol" loading="lazy" className="w-full shadow-lg" />
        </div>
      </section>

      <Divider from={BG.white} to={BG.gray} variant="curve" />
      {/* AB-06: Get in touch — now with an actual action */}
      <section className="bg-site-gray py-16 text-center md:py-20" aria-labelledby="get-in-touch">
        <div className="site-container max-w-4xl">
          <BigHeading id="get-in-touch" center>
            Get In Touch
          </BigHeading>
          <p className="mt-6 font-mont text-lg leading-relaxed text-[#13120d] md:text-2xl">{ABOUT.getInTouch}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="/contact/" className="site-btn site-btn-solid">
              Contact us
            </a>
            <a href="/request-quote/" className="site-btn">
              Request a quote
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
