import React from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY, FOOTER_CATALOG, FOOTER_SOLUTIONS, media } from './config';
import { Logo } from './Header';
import { Edge } from './ui';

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
    {[
      { href: COMPANY.facebook, label: 'RedFort Tech on Facebook', Icon: Facebook },
      { href: COMPANY.linkedin, label: 'RedFort Tech on LinkedIn', Icon: LinkedIn },
    ].map(({ href, label, Icon }) => (
      <li key={href}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="flex h-10 w-10 items-center justify-center border border-s-line-strong text-s-strong transition-colors hover:border-site-red hover:bg-site-red hover:text-white"
        >
          <Icon />
        </a>
      </li>
    ))}
  </ul>
);

const ColTitle: React.FC<{ children: React.ReactNode; id: string }> = ({ children, id }) => (
  <h2 id={id} className="font-display text-base font-bold !text-white">
    {children}
  </h2>
);

const FootLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <li>
    <a href={href} className="inline-flex min-h-8 items-center text-[0.9375rem] text-s-muted transition-colors hover:text-white">
      {children}
    </a>
  </li>
);

export const Footer: React.FC = () => (
  <footer className="site-dark relative mt-auto">
    <Edge color="dark" flip />
    <div className="site-container pb-14 pt-20 md:pt-24">
      <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr] lg:gap-12">
        <section aria-labelledby="f-about">
          {/* GC-10: footer logo, with alt text */}
          <a href="/" aria-label="RedFort Tech home" className="inline-block">
            <Logo variant="light" className="h-12 w-auto" />
          </a>
          <h2 id="f-about" className="sr-only">
            About RedFort
          </h2>
          <p className="mt-6 max-w-sm text-[0.9375rem] leading-relaxed text-s-muted">
            Your partner in navigating the digital frontier. Empowering businesses with tailored IT solutions. Driving innovation, delivering excellence.
          </p>
          <p className="mt-6 text-sm text-s-muted">
            RedFort’s GSA MAS: <span className="font-semibold text-white">{COMPANY.gsaMas}</span>
          </p>
          <a
            href={media(COMPANY.certificate)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block max-w-sm text-sm font-semibold text-white underline decoration-site-red decoration-2 underline-offset-4 hover:decoration-white"
          >
            Certified with ISO 9001:2015 and CMMI maturity level 1
            <ArrowUpRight className="ml-1 inline-block h-4 w-4 align-[-3px]" aria-hidden="true" />
            <span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
        </section>

        <nav aria-labelledby="f-solutions">
          <ColTitle id="f-solutions">Solutions</ColTitle>
          <ul className="mt-5 space-y-1">
            {FOOTER_SOLUTIONS.map((l) => (
              <FootLink key={l.href} href={l.href}>
                {l.label}
              </FootLink>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="f-catalog">
          <ColTitle id="f-catalog">Products</ColTitle>
          <ul className="mt-5 space-y-1">
            {FOOTER_CATALOG.map((l) => (
              <FootLink key={l.href} href={l.href}>
                {l.label}
              </FootLink>
            ))}
            <FootLink href="/blog/">News &amp; Blog</FootLink>
            <FootLink href="/about-us/">About us</FootLink>
          </ul>
        </nav>

        <section aria-labelledby="f-contact">
          <ColTitle id="f-contact">Contact us</ColTitle>
          <address className="mt-5 space-y-4 text-[0.9375rem] not-italic text-s-muted">
            <p className="flex gap-3">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-site-red" aria-hidden="true" />
              <span>
                {COMPANY.addressLines[0]},
                <br />
                {COMPANY.addressLines[1]}
              </span>
            </p>
            <p className="flex gap-3">
              <Phone className="mt-1 h-4 w-4 shrink-0 text-site-red" aria-hidden="true" />
              <span>
                Company Main:{' '}
                <a href={COMPANY.phoneHref} className="text-white hover:underline">
                  {COMPANY.phone}
                </a>
              </span>
            </p>
            <p className="flex gap-3">
              <Mail className="mt-1 h-4 w-4 shrink-0 text-site-red" aria-hidden="true" />
              <a href={`mailto:${COMPANY.email}`} className="text-white hover:underline">
                {COMPANY.email}
              </a>
            </p>
          </address>
          <SocialLinks className="mt-6" />
        </section>
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-s-line pt-7 text-sm text-s-muted">
        {/* Defect 16: copyright year is current, not hard-coded. */}
        <p>
          © Copyright {new Date().getFullYear()} <span className="font-semibold text-white">RedFort Tech</span>
        </p>
        <p>{COMPANY.legalName} · Falls Church, Virginia</p>
      </div>
    </div>
  </footer>
);
