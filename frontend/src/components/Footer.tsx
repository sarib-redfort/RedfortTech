import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Linkedin, Twitter, Github } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { RedFortLogo } from './RedFortLogo';

const SITE_LINKS = [
  { label: 'About Us', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Industries', path: '/industries' },
  { label: 'Case Studies', path: '/case-studies' },
  { label: 'Resources', path: '/resources' },
  { label: 'Contact Us', path: '/contact' },
];

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { cmsData } = useCMS();
  const { settings } = cmsData;

  const socials = [
    { href: settings.socialLinks?.linkedin, label: 'LinkedIn', Icon: Linkedin },
    { href: settings.socialLinks?.twitter, label: 'X', Icon: Twitter },
    { href: settings.socialLinks?.github, label: 'GitHub', Icon: Github },
  ].filter((s) => Boolean(s.href));

  const companyName = settings.companyName || 'RedFort Technologies';

  return (
    <footer id="main-footer" className="on-dark border-t border-onblack-line bg-brand-black text-brand-white">
      <div className="rf-container py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Identity */}
          <div className="lg:col-span-5">
            <Link href="/" aria-label={`${companyName} — home`} className="inline-flex rounded-xs">
              <RedFortLogo className="h-9" />
            </Link>

            {cmsData.homepage.about.description && (
              <p className="mt-5 max-w-sm text-small text-onblack-muted">
                {cmsData.homepage.about.description}
              </p>
            )}

            {socials.length > 0 && (
              <ul className="mt-6 flex items-center gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${companyName} on ${label}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-onblack-line text-onblack-muted transition-colors hover:border-brand-white hover:text-brand-white"
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Site links */}
          <nav aria-label="Footer" className="lg:col-span-3">
            <h2 className="text-h4 font-bold text-brand-white">Company</h2>
            <ul className="mt-4 space-y-3">
              {SITE_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    className="inline-flex min-h-7 items-center rounded-xs text-small text-onblack-muted transition-colors hover:text-brand-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact — every value comes from CMS settings */}
          <div className="lg:col-span-4">
            <h2 className="text-h4 font-bold text-brand-white">Get in touch</h2>
            <ul className="mt-4 space-y-3 text-small text-onblack-muted">
              {settings.email && (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex min-h-7 items-start gap-3 rounded-xs transition-colors hover:text-brand-white"
                  >
                    <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{settings.email}</span>
                  </a>
                </li>
              )}
              {settings.phone && (
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                    className="inline-flex min-h-7 items-start gap-3 rounded-xs transition-colors hover:text-brand-white"
                  >
                    <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{settings.phone}</span>
                  </a>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{settings.address}</span>
                </li>
              )}
            </ul>

            <Link href="/contact" className="rf-btn rf-btn-onblack mt-6">
              Book a consultation
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-onblack-line pt-6 text-micro text-onblack-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {companyName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
