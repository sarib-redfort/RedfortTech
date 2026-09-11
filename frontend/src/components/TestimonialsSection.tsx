import React, { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useCMS } from '../context/CMSContext';
import { publicApi } from '../utils/axios';
import { extractData, str } from '../utils/api';
import { Section, SectionHeading } from './Section';

interface Testimonial {
  id: string;
  name: string;
  designation: string;
  company: string;
  review: string;
  image: string;
  rating: number;
  badgeText: string;
}

export const TestimonialsSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  // The heading is CMS-managed; this component previously hardcoded it.
  const sectionData = cmsData.homepage.testimonials;

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/testimonials')
      .then((response) => {
        if (cancelled) return;
        setTestimonials(
          extractData(response.data).map((item) => ({
            id: str(item.id) || str(item._id),
            name: str(item.name),
            designation: str(item.designation),
            company: str(item.company),
            review: str(item.review),
            image: str(item.image),
            rating: typeof item.rating === 'number' ? item.rating : 5,
            badgeText: str(item.badgeText),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setTestimonials([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (testimonials.length === 0) return null;

  return (
    <Section id="testimonials-section" surface="white" divided aria-labelledby="testimonials-heading">
      <div ref={sectionRef}>
        <SectionHeading
          id="testimonials-heading"
          heading={sectionData.heading}
          description={sectionData.description}
        />

        {/* Quotes are set as type on the page rather than inside cards, so the
            words carry the section instead of the container. */}
        <ul
          data-reveal-group
          className={`mt-12 grid gap-10 ${
            testimonials.length > 1 ? 'md:grid-cols-2 lg:gap-12' : ''
          }`}
        >
          {testimonials.map((testimonial) => (
            <li key={testimonial.id} className="border-t-2 border-brand-red pt-6">
              <figure>
                <blockquote>
                  <p
                    className={`text-ink ${
                      testimonials.length === 1
                        ? 'rf-measure text-h2 font-display font-bold'
                        : 'text-lead'
                    }`}
                  >
                    {testimonial.review}
                  </p>
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-4">
                  {testimonial.image && (
                    <img
                      src={testimonial.image}
                      alt=""
                      width={96}
                      height={96}
                      loading="lazy"
                      decoding="async"
                      className="size-12 shrink-0 rounded-sm border border-line object-cover"
                    />
                  )}
                  <div>
                    <p className="text-small font-semibold text-ink">{testimonial.name}</p>
                    <p className="text-micro text-ink-muted">
                      {[testimonial.designation, testimonial.company].filter(Boolean).join(', ')}
                    </p>
                  </div>

                  {testimonial.rating > 0 && (
                    <p className="ml-auto flex items-center gap-1">
                      {/* The numeric rating is stated for assistive technology;
                          the stars repeat it visually. */}
                      <span className="sr-only">{testimonial.rating} out of 5</span>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 ${
                            i < testimonial.rating
                              ? 'fill-brand-red text-brand-red'
                              : 'text-line-strong'
                          }`}
                        />
                      ))}
                    </p>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
};
