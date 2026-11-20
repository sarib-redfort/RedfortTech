import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY, FOOTER_CATALOG, FOOTER_SOLUTIONS, media } from './config';

const Facebook = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" />
  </svg>
);
const LinkedIn = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
    <path d="M6.9 8.8H3.8V20h3.1V8.8zM5.3 3.8a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6zM20.2 13.6c0-3-1.6-4.9-4.3-4.9-1.4 0-2.4.8-2.8 1.5V8.8H10V20h3.1v-5.9c0-1.5.7-2.6 2.1-2.6 1.3 0 1.9.9 1.9 2.6V20h3.1v-6.4z" />
  </svg>
);

export const SocialLinks: React.FC<{ className?: string }> = ({ className = '' }) => (
  <ul className={`flex items-center gap-2 ${className}`}>
    <li>
      <a
        href={COMPANY.facebook}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="RedFort Tech on Facebook"
        className="flex h-10 w-10 items-center justify-center text-site-red transition-colors hover:text-white"
      >
        <Facebook />
      </a>
    </li>
    <li>
      <a
        href={COMPANY.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="RedFort Tech on LinkedIn"
        className="flex h-10 w-10 items-center justify-center text-site-red transition-colors hover:text-white"
      >
        <LinkedIn />
      </a>
    </li>
  </ul>
);

const ColTitle: React.FC<{ children: React.ReactNode; id: string }> = ({ children, id }) => (
  <h2 id={id} className="font-mont text-[0.9375rem] font-semibold uppercase tracking-[0.08em] !text-[#13120d]">
    {children}
  </h2>
);

export const Footer: React.FC = () => (
  <footer className="mt-auto">
    <div className="bg-site-gray py-14 md:py-16">
      <div className="site-container grid gap-10 md:grid-cols-2 lg:grid-cols-[1fr_1.4fr_1fr_1fr_1.2fr] lg:gap-8">
        <div>
          {/* GC-10: footer logo, now with alt text */}
          <a href="/" aria-label="RedFort Tech home" className="inline-block">
            <img src={media(COMPANY.logoDark)} alt="RedFort Tech" width={198} height={64} loading="eager" className="h-14 w-auto" />
          </a>
        </div>

        <section aria-labelledby="f-about">
          <ColTitle id="f-about">About RedFort</ColTitle>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-site-muted">
            Your partner in navigating the digital frontier. Empowering businesses with tailored IT solutions. Driving innovation,
            delivering excellence.
          </p>
          <p className="mt-4 font-mont text-xs font-bold uppercase tracking-wide text-site-ink">
            RedFort’s GSA MAS: {COMPANY.gsaMas}
          </p>
          <p className="mt-3">
            <a
              href={media(COMPANY.certificate)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mont text-xs font-bold uppercase tracking-wide text-site-ink underline decoration-site-red decoration-2 underline-offset-4 hover:text-site-red"
            >
              Certified with ISO 9001:2015 and CMMI maturity level 1
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </p>
        </section>

        <nav aria-labelledby="f-solutions">
          <ColTitle id="f-solutions">Solutions</ColTitle>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
            {FOOTER_SOLUTIONS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-site-muted hover:text-site-red">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="f-catalog">
          <ColTitle id="f-catalog">Products</ColTitle>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
            {FOOTER_CATALOG.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-site-muted hover:text-site-red">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href="/blog/" className="text-site-muted hover:text-site-red">
                News &amp; Blog
              </a>
            </li>
          </ul>
        </nav>

        <section aria-labelledby="f-contact">
          <ColTitle id="f-contact">Contact us</ColTitle>
          <address className="mt-4 space-y-3 text-[0.9375rem] not-italic text-site-muted">
            <p className="flex gap-2.5">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-site-red" aria-hidden="true" />
              <span>
                {COMPANY.addressLines[0]},
                <br />
                {COMPANY.addressLines[1]}
              </span>
            </p>
            <p className="flex gap-2.5">
              <Phone className="mt-1 h-4 w-4 shrink-0 text-site-red" aria-hidden="true" />
              <span>
                Company Main:{' '}
                <a href={COMPANY.phoneHref} className="hover:text-site-red">
                  {COMPANY.phone}
                </a>
              </span>
            </p>
            <p className="flex gap-2.5">
              <Mail className="mt-1 h-4 w-4 shrink-0 text-site-red" aria-hidden="true" />
              <a href={`mailto:${COMPANY.email}`} className="hover:text-site-red">
                {COMPANY.email}
              </a>
            </p>
          </address>
        </section>
      </div>
    </div>
    <div className="bg-black py-4 text-white">
      <div className="site-container flex flex-wrap items-center justify-between gap-3">
        {/* Defect 16: copyright year is current, not hard-coded 2025. */}
        <p className="text-sm">
          © Copyright {new Date().getFullYear()} <span className="font-semibold">RedFort Tech</span>
        </p>
        <SocialLinks />
      </div>
    </div>
  </footer>
);
