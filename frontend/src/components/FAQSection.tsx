import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Plus, ArrowRight } from 'lucide-react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { getSectionFAQData } from '../data/faqData';
import { publicApi } from '../utils/axios';
import { extractData, str } from '../utils/api';
import { Section, SectionHeading } from './Section';

interface FAQSectionProps {
  section?: string;
  customTitle?: string;
  customDescription?: string;
  /** Accepted for compatibility; eyebrow labels are no longer rendered. */
  customBadge?: string;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQSection: React.FC<FAQSectionProps> = ({
  section = 'home',
  customTitle,
  customDescription,
}) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const sectionData = getSectionFAQData(section);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);

  const title = customTitle || sectionData.title;
  const description = customDescription || sectionData.description;

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/faqs')
      .then((response) => {
        if (cancelled) return;
        setFaqs(
          extractData(response.data)
            .filter((f) => f.targetPage === section && f.isActive !== false)
            .map((f) => ({
              id: str(f.id),
              question: str(f.question),
              answer: str(f.answer),
            }))
        );
      })
      .catch(() => {
        if (!cancelled) setFaqs([]);
      });

    return () => {
      cancelled = true;
    };
  }, [section]);

  if (faqs.length === 0) return null;

  const displayedFaqs = faqs.slice(0, 5);
  const hasMore = faqs.length > 5;

  return (
    <Section id="faq-section" surface="white" divided aria-labelledby="faq-heading">
      <div ref={sectionRef} className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <SectionHeading id="faq-heading" heading={title} description={description} />

          {hasMore && (
            <Link href={`/faq/${section}`} className="rf-link mt-6">
              All questions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Native disclosure elements: keyboard operable and expandable without
            JavaScript, and findable by in-page browser search. */}
        <div className="lg:col-span-8">
          <ul className="border-t border-line">
            {displayedFaqs.map((faq) => (
              <li key={faq.id} className="border-b border-line">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left">
                    <h3 className="text-h4 font-bold text-ink">{faq.question}</h3>
                    <Plus
                      className="mt-0.5 h-5 w-5 shrink-0 text-brand-red transition-transform duration-200 group-open:rotate-45"
                      aria-hidden="true"
                    />
                  </summary>
                  {/* Answers are authored in a plain textarea in the CMS, so
                      they are rendered as text rather than markup. */}
                  <p className="rf-measure pb-6 text-small text-ink-muted">{faq.answer}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
};
