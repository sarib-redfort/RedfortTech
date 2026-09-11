import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { Section } from './Section';

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();

  const aboutData = cmsData.homepage.about;
  const hasImage = Boolean(aboutData.image);

  const heading = (
    <div className="rf-section-head">
      <h2 id="about-heading" className="text-h2 font-extrabold text-ink">
        {aboutData.heading}
      </h2>
    </div>
  );

  const body = (
    <>
      {aboutData.description && (
        <p className="text-lead text-ink-muted">{aboutData.description}</p>
      )}

      <Link href="/about" className="rf-link mt-8">
        More about the company
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </>
  );

  return (
    <Section id="about-section" surface="paper" divided aria-labelledby="about-heading">
      {hasImage ? (
        <div ref={sectionRef} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Text ahead of the picture in the DOM so the section reads in
              order; `order-2` moves the picture to the right on wide screens. */}
          <div className="lg:col-span-6 lg:order-1">
            {heading}
            <div className="rf-measure mt-6">{body}</div>
          </div>

          <div className="lg:col-span-6 lg:order-2">
            <img
              src={aboutData.image}
              alt=""
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="aspect-4/3 w-full rounded-sm border border-line object-cover"
            />
          </div>
        </div>
      ) : (
        /* With no CMS image this is a statement rather than an illustrated
           block: heading left, text right. Falling back to a stock photograph
           here only repeated one already used elsewhere on the page. */
        <div ref={sectionRef} className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">{heading}</div>
          <div className="lg:col-span-7">{body}</div>
        </div>
      )}
    </Section>
  );
};
