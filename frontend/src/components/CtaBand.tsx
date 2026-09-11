import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useCMS } from '../context/CMSContext';

/**
 * The single full-bleed red moment on the page.
 *
 * Red is otherwise reserved for small markers and one button per view, so this
 * band is the loudest element and is used once, immediately before the closing
 * contact section. Copy comes from the CMS contact fields.
 */
export const CtaBand: React.FC = () => {
  const { cmsData } = useCMS();
  const heading = cmsData.homepage.contact?.heading || cmsData.contactPage?.heading;

  if (!heading) return null;

  return (
    <section aria-labelledby="cta-band-heading" className="bg-brand-red text-brand-white">
      <div className="rf-container py-14 lg:py-16">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <h2
            id="cta-band-heading"
            className="max-w-2xl text-h2 font-extrabold text-brand-white"
          >
            {heading}
          </h2>

          <Link
            href="/contact"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-sm bg-brand-white px-7 text-small font-semibold text-brand-black transition-colors hover:bg-paper"
          >
            Start the conversation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
