import React, { useState, useEffect } from 'react';
import { useRouter } from '../context/RouterContext';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { RedFortLogo } from './RedFortLogo';

/**
 * Primary site navigation.
 *
 * The route list is defined here because the CMS has no navigation model —
 * it mirrors the site structure document. Contact details come from CMS
 * settings so they stay editable.
 */
const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Industries', path: '/industries' },
  { label: 'Case Studies', path: '/case-studies' },
  { label: 'Resources', path: '/resources' },
  { label: 'Contact Us', path: '/contact' },
];

export const Navbar: React.FC = () => {
  const { currentPath } = useRouter();
  const { cmsData } = useCMS();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the drawer on route change so navigating never leaves it open.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  // While the drawer is open, keep the page behind it still and allow Escape to close.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const isActive = (path: string) => currentPath === path;

  return (
    <header
      id="main-header"
      className={`on-dark sticky top-0 z-50 bg-brand-black transition-shadow duration-200 ${
        scrolled ? 'border-b border-onblack-line' : 'border-b border-transparent'
      }`}
    >
      <div className="rf-container">
        <div className="flex h-16 items-center justify-between gap-6 lg:h-20">
          <Link
            id="nav-logo"
            href="/"
            aria-label={`${cmsData.settings.companyName || 'RedFort.Tech'} — home`}
            className="flex shrink-0 items-center rounded-xs"
          >
            <RedFortLogo className="h-8 lg:h-9" />
          </Link>

          {/* Desktop navigation */}
          <nav id="desktop-nav-links" aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    id={`nav-link-${link.path.replace('/', '') || 'home'}`}
                    href={link.path}
                    aria-current={isActive(link.path) ? 'page' : undefined}
                    className={`relative block rounded-xs px-3 py-2 text-small font-semibold transition-colors duration-200 ${
                      isActive(link.path)
                        ? 'text-brand-white'
                        : 'text-onblack-muted hover:text-brand-white'
                    }`}
                  >
                    {link.label}
                    {/* The active route is marked by a rule, not colour alone. */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-3 -bottom-px h-0.5 bg-brand-red transition-opacity duration-200 ${
                        isActive(link.path) ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden shrink-0 lg:block">
            <Link id="join-us-nav-btn" href="/contact" className="rf-btn rf-btn-primary">
              Book a consultation
            </Link>
          </div>

          {/* Mobile trigger */}
          <button
            id="mobile-menu-toggle-btn"
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu-drawer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-sm text-brand-white lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer. Positioned below the bar rather than at a fixed offset
          so it stays attached at every header height. */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu-drawer"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-onblack-line bg-brand-black lg:hidden"
        >
          <nav aria-label="Main" className="rf-container py-4">
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    aria-current={isActive(link.path) ? 'page' : undefined}
                    className={`flex min-h-12 items-center gap-3 border-l-2 py-3 pl-4 text-base font-semibold transition-colors ${
                      isActive(link.path)
                        ? 'border-brand-red text-brand-white'
                        : 'border-transparent text-onblack-muted hover:text-brand-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-onblack-line pt-4">
              <Link href="/contact" className="rf-btn rf-btn-primary w-full">
                Book a consultation
              </Link>

              {cmsData.settings.email && (
                <a
                  href={`mailto:${cmsData.settings.email}`}
                  className="mt-3 block py-2 text-center text-small text-onblack-muted hover:text-brand-white"
                >
                  {cmsData.settings.email}
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
