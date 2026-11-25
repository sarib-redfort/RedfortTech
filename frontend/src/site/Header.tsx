import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Boxes,
  ChevronDown,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  Menu,
  Network,
  Phone,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { COMPANY, PRIMARY_NAV, SOLUTIONS_NAV, SolutionItem, isExternal, media, normalizePath } from './config';
import { useQuote } from './lists';
import { setScrollLocked } from './motion';
import { Arrow, ExtLinkProps } from './ui';

export const SOLUTION_ICONS: Record<SolutionItem['icon'], React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>> = {
  shield: ShieldCheck,
  training: GraduationCap,
  staffing: Users,
  integration: Network,
  management: Settings2,
  infra: Boxes,
};

/** Brand logo. `light` = white wordmark for dark surfaces; `dark` = black wordmark for white surfaces. */
export const Logo: React.FC<{ variant?: 'light' | 'dark'; className?: string }> = ({ variant = 'dark', className = 'h-10 w-auto' }) =>
  variant === 'light' ? (
    <img
      src={media(COMPANY.logoLight)}
      srcSet={`${media(COMPANY.logoLight)} 1x, ${media(COMPANY.logoLight.replace('_1x.png', '_2x.png'))} 2x`}
      alt="RedFort Tech"
      width={164}
      height={53}
      className={className}
    />
  ) : (
    <img src={media(COMPANY.logoDark)} alt="RedFort Tech" width={874} height={282} className={className} />
  );

const SearchForm: React.FC<{ onDone?: () => void; autoFocus?: boolean; id: string }> = ({ onDone, autoFocus, id }) => {
  const { navigate } = useRouter();
  const [q, setQ] = useState('');
  return (
    <form
      role="search"
      action="/"
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        const term = q.trim();
        if (!term) return;
        navigate(`/?s=${encodeURIComponent(term)}`);
        onDone?.();
      }}
      className="flex w-full gap-2"
    >
      <label htmlFor={id} className="sr-only">
        Search
      </label>
      <input
        id={id}
        name="s"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        placeholder="Search pages, articles and products…"
        className="site-input"
      />
      <button type="submit" className="site-btn site-btn-dark" aria-label="Search">
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
};

/** Top-level link: red underline draws in on hover and stays on the current page. */
const linkCls = (active: boolean, overlay = false) =>
  `group relative flex h-full items-center gap-1.5 whitespace-nowrap px-3 font-display text-[0.9375rem] font-semibold transition-colors xl:px-4 ${
    overlay ? (active ? 'text-white' : 'text-white/80 hover:text-white') : active ? 'text-site-black' : 'text-[#3f3d38] hover:text-site-black'
  }`;
const Underline: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    aria-hidden="true"
    className={`absolute inset-x-3 bottom-0 h-0.5 origin-left bg-site-red transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] xl:inset-x-4 ${
      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
    }`}
  />
);

/** Desktop "Solutions" menu. Opens on click or hover; Escape, outside click or leaving focus closes it. */
const SolutionsMenu: React.FC<{ isActive: (href: string) => boolean; overlay: boolean }> = ({ isActive, overlay }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLLIElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  /** True when the current open state came from a mouse hover, so the click that follows doesn't close it. */
  const hoverOpened = useRef(false);
  const panelId = useId();
  const anyActive = SOLUTIONS_NAV.some((s) => isActive(s.href));

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <li
      ref={wrapRef}
      className="relative h-full"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        window.clearTimeout(closeTimer.current);
        if (!open) hoverOpened.current = true;
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        closeTimer.current = window.setTimeout(() => {
          hoverOpened.current = false;
          setOpen(false);
        }, 160);
      }}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (hoverOpened.current) {
            hoverOpened.current = false;
            return;
          }
          setOpen((v) => !v);
        }}
        className={linkCls(anyActive || open, overlay)}
      >
        Solutions
        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        <Underline active={anyActive || open} />
      </button>

      <div id={panelId} hidden={!open} className="absolute left-1/2 top-full w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2">
        <div className="site-menu-in border border-[#e2e1dd] border-t-site-red bg-white shadow-[0_24px_60px_-20px_rgba(19,18,13,.35)] [border-top-width:2px]">
          <ul className="grid gap-x-2 p-4 sm:grid-cols-2">
            {SOLUTIONS_NAV.map((s) => {
              const Icon = SOLUTION_ICONS[s.icon];
              const active = isActive(s.href);
              return (
                <li key={s.href}>
                  <a
                    href={s.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={`group/item flex gap-4 p-4 transition-colors ${active ? 'bg-site-paper' : 'hover:bg-site-paper'}`}
                  >
                    <Icon className="mt-0.5 h-6 w-6 shrink-0 text-site-red" strokeWidth={1.5} aria-hidden={true} />
                    <span>
                      <span className="block font-display text-[0.9375rem] font-bold text-site-black">{s.label}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-[#67645e]">{s.description}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e1dd] bg-site-paper px-8 py-4">
            <p className="text-sm text-[#67645e]">
              GSA MAS <span className="ml-1 font-semibold text-site-black">{COMPANY.gsaMas}</span>
            </p>
            <a href="/request-quote/" onClick={() => setOpen(false)} className="site-link">
              Request a quote <Arrow />
            </a>
          </div>
        </div>
      </div>
    </li>
  );
};

export const Header: React.FC = () => {
  const { currentPath } = useRouter();
  const [drawer, setDrawer] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const quoteItems = useQuote();
  const quoteCount = quoteItems.reduce((n, i) => n + i.qty, 0);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      // Transparent over a full-bleed hero that opts in, until it has scrolled past the bar.
      const hero = document.querySelector('[data-hero-overlay]');
      setOverlay(!!hero && hero.getBoundingClientRect().bottom > 80);
    };
    onScroll();
    // Re-check once the new route has rendered.
    const t = window.setTimeout(onScroll, 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('scroll', onScroll);
    };
  }, [currentPath]);

  // Close overlays on navigation.
  useEffect(() => {
    setDrawer(false);
    setSearchOpen(false);
  }, [currentPath]);

  // Drawer: lock scroll, Escape closes, focus moves in and back out.
  useEffect(() => {
    if (!drawer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setScrollLocked(true);
    drawerRef.current?.querySelector<HTMLElement>('a,button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    const btn = menuBtnRef.current;
    return () => {
      document.body.style.overflow = prev;
      setScrollLocked(false);
      window.removeEventListener('keydown', onKey);
      btn?.focus();
    };
  }, [drawer]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSearchOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const here = normalizePath(currentPath);
  const isActive = (href: string) =>
    href.startsWith('/') && (href === '/' ? here === '/' : here === normalizePath(href) || here.startsWith(normalizePath(href) + '/'));
  const solutionsActive = SOLUTIONS_NAV.some((s) => isActive(s.href));

  // In the drawer, open the Solutions group when the current page is one of them.
  useEffect(() => {
    if (drawer) setSolutionsOpen(solutionsActive);
  }, [drawer, solutionsActive]);

  const solid = !overlay || searchOpen;
  const iconBtn = `relative flex h-11 w-11 items-center justify-center transition-colors ${solid ? 'text-site-black hover:text-site-red' : 'text-white hover:text-white/75'}`;

  return (
    <>
      {/* Utility bar: credentials and direct contact. Scrolls away; desktop only. */}
      <div className="hidden bg-site-black text-[0.8125rem] text-white/70 lg:block">
        <div className="mx-auto flex h-9 max-w-[90rem] items-center justify-between gap-6 px-6">
          <p className="flex items-center gap-4">
            <span>
              GSA MAS <span className="font-semibold text-white">{COMPANY.gsaMas}</span>
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            <span>ISO 9001:2015</span>
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            <span>CMMI Level 1</span>
          </p>
          <p className="flex items-center gap-6">
            <a href={COMPANY.phoneHref} className="flex items-center gap-2 transition-colors hover:text-white">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {COMPANY.phone}
            </a>
            <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-2 transition-colors hover:text-white">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {COMPANY.email}
            </a>
          </p>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-500 ${
          !solid
            ? 'border-white/15 bg-transparent'
            : scrolled
              ? 'border-transparent bg-white shadow-[0_8px_30px_-12px_rgba(19,18,13,.25)]'
              : 'border-[#e2e1dd] bg-white'
        }`}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center gap-4 px-4 sm:px-6">
          <a href="/" className="flex shrink-0 items-center" aria-label="RedFort Tech home">
            <Logo variant={solid ? 'dark' : 'light'} className="h-10 w-auto sm:h-11" />
          </a>

          <nav aria-label="Primary" className="mx-auto hidden h-full lg:block">
            <ul className="flex h-full items-stretch">
              {PRIMARY_NAV.map((item) =>
                'children' in item ? (
                  <SolutionsMenu key={item.label} isActive={isActive} overlay={!solid} />
                ) : (
                  <li key={item.href} className="h-full">
                    <a href={item.href} {...ExtLinkProps(item.href)} aria-current={isActive(item.href) ? 'page' : undefined} className={linkCls(isActive(item.href), !solid)}>
                      {item.label}
                      {isExternal(item.href) && (
                        <>
                          <ExternalLink className="h-3 w-3 opacity-50" aria-hidden="true" />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </>
                      )}
                      <Underline active={isActive(item.href)} />
                    </a>
                  </li>
                )
              )}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-expanded={searchOpen}
              aria-controls="site-search-panel"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              className={iconBtn}
            >
              {searchOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Search className="h-5 w-5" aria-hidden="true" />}
            </button>
            <a href="/request-quote/" className={`${iconBtn} xl:hidden`} aria-label={`Quote request, ${quoteCount} item${quoteCount === 1 ? '' : 's'}`}>
              <FileText className="h-5 w-5" aria-hidden="true" />
              {quoteCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-site-red px-1 text-[0.6875rem] font-bold leading-none text-white">
                  {quoteCount > 99 ? '99+' : quoteCount}
                </span>
              )}
            </a>
            <a href="/request-quote/" className="site-btn site-btn-primary site-btn-sm ml-3 hidden xl:inline-flex">
              Request a quote
              {quoteCount > 0 ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[0.6875rem] font-bold leading-none text-site-red">
                  <span className="sr-only">, </span>
                  {quoteCount > 99 ? '99+' : quoteCount}
                  <span className="sr-only"> item{quoteCount === 1 ? '' : 's'}</span>
                </span>
              ) : (
                <Arrow />
              )}
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setDrawer(true)}
              aria-expanded={drawer}
              aria-controls="site-drawer"
              className={`${iconBtn} lg:hidden`}
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
              <span className="sr-only">Menu</span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div id="site-search-panel" className="site-menu-in border-t border-[#e2e1dd] bg-white">
            <div className="site-container py-5">
              <SearchForm id="header-search" autoFocus onDone={() => setSearchOpen(false)} />
            </div>
          </div>
        )}
      </header>

      {/* Mobile / tablet drawer (GC-04) */}
      <div className={`fixed inset-0 z-[60] lg:hidden ${drawer ? '' : 'pointer-events-none'}`} aria-hidden={!drawer}>
        <div className={`absolute inset-0 bg-site-black/60 transition-opacity duration-300 ${drawer ? 'opacity-100' : 'opacity-0'}`} onClick={() => setDrawer(false)} />
        <div
          id="site-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          inert={!drawer}
          data-lenis-prevent=""
          className={`absolute right-0 top-0 flex h-full w-[min(24rem,90vw)] flex-col bg-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] ${
            drawer ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-[4.5rem] items-center justify-between border-b border-[#e2e1dd] px-5">
            <Logo className="h-9 w-auto" />
            <button type="button" onClick={() => setDrawer(false)} className="flex h-11 items-center gap-2 px-2 text-sm font-semibold text-site-black hover:text-site-red">
              Close <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-3">
            <ul>
              {PRIMARY_NAV.map((item) =>
                'children' in item ? (
                  <li key={item.label} className="border-b border-[#e2e1dd]">
                    <button
                      type="button"
                      aria-expanded={solutionsOpen}
                      aria-controls="drawer-solutions"
                      onClick={() => setSolutionsOpen((v) => !v)}
                      className={`flex w-full items-center justify-between py-4 font-display text-lg font-bold ${solutionsActive ? 'text-site-red' : 'text-site-black'}`}
                    >
                      {item.label}
                      <ChevronDown className={`h-5 w-5 transition-transform ${solutionsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                    <ul id="drawer-solutions" hidden={!solutionsOpen} className="pb-3">
                      {item.children.map((s) => {
                        const Icon = SOLUTION_ICONS[s.icon];
                        const active = isActive(s.href);
                        return (
                          <li key={s.href}>
                            <a
                              href={s.href}
                              aria-current={active ? 'page' : undefined}
                              className={`flex min-h-11 items-center gap-3 text-[0.9375rem] ${active ? 'font-semibold text-site-red' : 'text-[#3f3d38] hover:text-site-black'}`}
                            >
                              <Icon className="h-4 w-4 text-site-red" strokeWidth={1.75} aria-hidden={true} />
                              {s.label}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ) : (
                  <li key={item.href} className="border-b border-[#e2e1dd]">
                    <a
                      href={item.href}
                      {...ExtLinkProps(item.href)}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={`flex items-center gap-2 py-4 font-display text-lg font-bold ${isActive(item.href) ? 'text-site-red' : 'text-site-black'}`}
                    >
                      {item.label}
                      {isExternal(item.href) && (
                        <>
                          <ExternalLink className="h-4 w-4 opacity-50" aria-hidden="true" />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </>
                      )}
                    </a>
                  </li>
                )
              )}
            </ul>
            <a href="/request-quote/" className="site-btn site-btn-primary mt-6 w-full">
              Request a quote {quoteCount > 0 && `(${quoteCount})`}
            </a>
            <div className="mt-5">
              <SearchForm id="drawer-search" onDone={() => setDrawer(false)} />
            </div>
            <div className="mt-8 space-y-1 border-t border-[#e2e1dd] pt-6 text-sm text-[#3f3d38]">
              <a href={COMPANY.phoneHref} className="flex min-h-10 items-center gap-2.5 hover:text-site-red">
                <Phone className="h-4 w-4 text-site-red" aria-hidden="true" />
                {COMPANY.phone}
              </a>
              <a href={`mailto:${COMPANY.email}`} className="flex min-h-10 items-center gap-2.5 hover:text-site-red">
                <Mail className="h-4 w-4 text-site-red" aria-hidden="true" />
                {COMPANY.email}
              </a>
            </div>
          </nav>
        </div>
      </div>
    </>
  );
};
