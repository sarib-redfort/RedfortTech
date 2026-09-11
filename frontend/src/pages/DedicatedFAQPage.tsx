import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { getSectionFAQData } from '../data/faqData';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { ArrowLeft, Plus } from 'lucide-react';
import { publicApi } from '../utils/axios';
import { extractData } from '../utils/api';
import { PageHeader, Section } from '../components/Section';

interface DedicatedFAQPageProps {
  sectionKey: string;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

// Extract array from API response shape

// Extract base target page from sectionKey (e.g. 'services/enterprise-ai-genai' => 'services')
const getTargetPage = (sectionKey: string): string => {
  return sectionKey.split('/')[0];
};

export const DedicatedFAQPage: React.FC<DedicatedFAQPageProps> = ({ sectionKey }) => {
  const sectionData = getSectionFAQData(sectionKey);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const containerRef = useRef<HTMLElement | null>(null);
  useGsapAnimations(containerRef);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await publicApi.get('/public/faqs');
        const data = extractData(response.data);
        const targetPage = getTargetPage(sectionKey);
        const filtered = data
          .filter(
            (f: Record<string, unknown>) =>
              f.targetPage === targetPage && f.isActive !== false
          )
          .map((f: Record<string, unknown>) => ({
            id: (f.id as string) || (f._id as string) || '',
            question: (f.question as string) || '',
            answer: (f.answer as string) || '',
          }));
        setFaqs(filtered);
      } catch {
        setFaqs([]);
      }
    };
    fetchFaqs();
  }, [sectionKey]);

  // Determine back URL
  const getBackUrl = () => {
    if (sectionKey === 'home') return '/';
    if (sectionKey === 'about') return '/about';
    if (sectionKey === 'services') return '/services';
    if (sectionKey.startsWith('services/')) return `/${sectionKey}`;
    if (sectionKey === 'industries') return '/industries';
    if (sectionKey.startsWith('industries/')) return `/${sectionKey}`;
    if (sectionKey === 'case-studies') return '/case-studies';
    if (sectionKey.startsWith('case-studies/')) return `/${sectionKey}`;
    if (sectionKey === 'contact') return '/contact';
    return '/';
  };

  const backUrl = getBackUrl();

  return (
    <main ref={containerRef} id="faq-page">
      <PageHeader heading={sectionData.title} description={sectionData.description}>
        <div className="mt-8">
          <Link
            href={backUrl}
            className="inline-flex min-h-9 items-center gap-2 text-small font-semibold text-ink-muted hover:text-brand-red"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </div>
      </PageHeader>

      <Section surface="paper">
        {faqs.length === 0 ? (
          <p className="text-ink-muted">No questions have been published for this section yet.</p>
        ) : (
          <ul className="mx-auto max-w-3xl border-t border-line">
            {faqs.map((faq) => (
              <li key={faq.id} className="border-b border-line">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left">
                    <h2 className="text-h4 font-bold text-ink">{faq.question}</h2>
                    <Plus
                      className="mt-0.5 h-5 w-5 shrink-0 text-brand-red transition-transform duration-200 group-open:rotate-45"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="rf-measure pb-6 text-small text-ink-muted">{faq.answer}</p>
                </details>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
};
