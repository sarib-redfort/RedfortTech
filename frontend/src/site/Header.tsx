import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Boxes,
  ChevronDown,
  ExternalLink,
  FileText,
  GraduationCap,
  Menu,
  Network,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { COMPANY, PRIMARY_NAV, SOLUTIONS_NAV, SolutionItem, isExternal, media, normalizePath } from './config';
import { useQuote } from './lists';
import { ExtLinkProps } from './ui';

const SOLUTION_ICONS: Record<SolutionItem['icon'], React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  shield: ShieldCheck,
  training: GraduationCap,
  staffing: Users,
  integration: Network,
  management: Settings2,
  infra: Boxes,
};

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
      className="flex w-full"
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
        className="min-h-12 w-full border border-white/20 bg-white/10 px-4 text-white placeholder:text-white/60 focus:border-white focus:outline-none"
      />
      <button
        type="submit"
        className="flex min-h-12 items-center gap-2 bg-site-red px-5 font-mont text-xs font-bold uppercase tracking-wider text-white hover:bg-site-red-deep"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Search</span>
      </button>
    </form>
  );
};

/** Top-level link: animated red underline grows from the left on hover and stays on the current page. */
const linkCls = (active: boolean) =>
  `group relative flex h-full items-center gap-1 whitespace-nowrap px-3 font-mont text-[0.8125rem] font-semibold uppercase tracking-[0.06em] transition-colors xl:px-4 ${
    active ? 'text-white' : 'text-white/80 hover:text-white'
  }`;
const Underline: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    aria-hidden="true"
    className={`absolute inset-x-3 bottom-4 h-0.5 origin-left bg-site-red transition-transform duration-300 xl:inset-x-4 ${
      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
    }`}
  />
);

/** Desktop "Solutions" mega-menu. Opens on click or hover; Escape, outside click or leaving focus closes it. */
const SolutionsMenu: React.FC<{ isActive: (href: string) => boolean }> = ({ isActive }) => {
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
      <button ref={btnRef} type="button" aria-expanded={open} aria-controls={panelId} onClick={() => {
          if (hoverOpened.current) {
            hoverOpened.current = false;
            return;
          }
          setOpen((v) => !v);
        }}
        className={linkCls(anyActive || open)}
      >
        Solutions
        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        <Underline active={anyActive || open} />
      </button>

      <div id={panelId} hidden={!open} className="absolute left-1/2 top-full w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2">
        <div className="site-menu-in overflow-hidden border-t-2 border-site-red bg-white text-site-ink shadow-[0_24px_48px_rgba(0,0,0,.28)]">
          <ul className="grid gap-1 p-3 sm:grid-cols-2">
            {SOLUTIONS_NAV.map((s) => {
              const Icon = SOLUTION_ICONS[s.icon];
              const active = isActive(s.href);
              return (
                <li key={s.href}>
                  <a
                    href={s.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={`group/item flex gap-3.5 p-3.5 transition-colors ${active ? 'bg-site-red-soft' : 'hover:bg-site-gray'}`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center transition-colors ${
                        active ? 'bg-site-red text-white' : 'bg-site-red-soft text-site-red group-hover/item:bg-site-red group-hover/item:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden={true} />
                    </span>
                    <span>
                      <span className="block font-mont text-[0.8125rem] font-bold uppercase tracking-wide text-site-ink">{s.label}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-site-muted">{s.description}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 bg-site-ink px-6 py-4 text-white">
            <p className="text-sm">
              <span className="font-mont text-xs font-bold uppercase tracking-wider text-white/60">GSA MAS</span>{' '}
              <span className="font-semibold">{COMPANY.gsaMas}</span>
            </p>
            <a
              href="/request-quote/"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-2 font-mont text-xs font-bold uppercase tracking-wider text-white hover:text-white/80"
            >
              Request a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
  const quoteItems = useQuote();
  const quoteCount = quoteItems.reduce((n, i) => n + i.qty, 0);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    drawerRef.current?.querySelector<HTMLElement>('a,button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    const btn = menuBtnRef.current;
    return () => {
      document.body.style.overflow = prev;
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

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-site-header text-white transition-shadow duration-300 ${
        scrolled ? 'border-transparent shadow-[0_10px_30px_rgba(0,0,0,.35)]' : 'border-white/10'
      }`}
    >
      {/* Thin brand-red rule along the top edge. */}
      <div aria-hidden="true" className="h-[3px] bg-site-red" />
      <div className={`mx-auto flex max-w-[90rem] items-center gap-4 px-4 transition-[height] duration-300 sm:px-6 ${scrolled ? 'h-16' : 'h-[4.5rem]'}`}>
        <a href="/" className="flex shrink-0 items-center" aria-label="RedFort Tech home">
          <img src={media(COMPANY.logoLight)} alt="RedFort Tech" width={164} height={53} className="h-10 w-auto sm:h-11" />
        </a>

        <nav aria-label="Primary" className="ml-auto hidden h-full lg:block">
          <ul className="flex h-full items-stretch">
            {PRIMARY_NAV.map((item) =>
              'children' in item ? (
                <SolutionsMenu key={item.label} isActive={isActive} />
              ) : (
                <li key={item.href} className="h-full">
                  <a href={item.href} {...ExtLinkProps(item.href)} aria-current={isActive(item.href) ? 'page' : undefined} className={linkCls(isActive(item.href))}>
                    {item.label}
                    {isExternal(item.href) && (
                      <>
                        <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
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

        <div className="ml-auto flex items-center gap-1 lg:ml-2 lg:border-l lg:border-white/15 lg:pl-3">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-controls="site-search-panel"
            aria-label={searchOpen ? 'Close search' : 'Open search'}
            className="flex h-11 w-11 items-center justify-center text-white/85 transition-colors hover:text-white"
          >
            {searchOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Search className="h-5 w-5" aria-hidden="true" />}
          </button>
          <a
            href="/request-quote/"
            className="relative flex h-11 w-11 items-center justify-center text-white/85 transition-colors hover:text-white"
            aria-label={`Quote request, ${quoteCount} item${quoteCount === 1 ? '' : 's'}`}
          >
            <FileText className="h-5 w-5" aria-hidden="true" />
            {quoteCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-site-red px-1 text-[0.6875rem] font-bold leading-none text-white">
                {quoteCount > 99 ? '99+' : quoteCount}
              </span>
            )}
          </a>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setDrawer(true)}
            aria-expanded={drawer}
            aria-controls="site-drawer"
            className="flex h-11 w-11 items-center justify-center text-white hover:text-white/80 lg:hidden"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div id="site-search-panel" className="border-t border-white/10 bg-site-header">
          <div className="site-container py-4">
            <SearchForm id="header-search" autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/* Mobile / tablet drawer (GC-04) */}
      <div className={`fixed inset-0 z-[60] lg:hidden ${drawer ? '' : 'pointer-events-none'}`} aria-hidden={!drawer}>
        <div className={`absolute inset-0 bg-black/60 transition-opacity ${drawer ? 'opacity-100' : 'opacity-0'}`} onClick={() => setDrawer(false)} />
        <div
          id="site-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          inert={!drawer}
          className={`absolute right-0 top-0 flex h-full w-[min(22rem,88vw)] flex-col border-l-4 border-site-red bg-site-header shadow-2xl transition-transform duration-300 ${
            drawer ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-[4.5rem] items-center justify-between border-b border-white/10 px-5">
            <span className="font-mont text-xs font-bold uppercase tracking-[0.2em] text-white/60">Menu</span>
            <button
              type="button"
              onClick={() => setDrawer(false)}
              className="flex h-11 items-center gap-2 font-mont text-xs font-bold uppercase tracking-wider text-white hover:text-white/80"
            >
              Close <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-3">
            <ul>
              {PRIMARY_NAV.map((item) =>
                'children' in item ? (
                  <li key={item.label} className="border-b border-white/10">
                    <button
                      type="button"
                      aria-expanded={solutionsOpen}
                      aria-controls="drawer-solutions"
                      onClick={() => setSolutionsOpen((v) => !v)}
                      className={`flex w-full items-center justify-between py-3.5 font-mont text-sm font-semibold uppercase tracking-wide ${
                        solutionsActive ? 'text-white' : 'text-white/90'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {solutionsActive && <span aria-hidden="true" className="h-4 w-1 bg-site-red" />}
                        {item.label}
                      </span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${solutionsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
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
                              className={`flex min-h-11 items-center gap-3 pl-2 text-[0.9375rem] ${active ? 'font-semibold text-white' : 'text-white/75 hover:text-white'}`}
                            >
                              <Icon className={`h-4 w-4 ${active ? 'text-site-red' : 'text-white/50'}`} aria-hidden={true} />
                              {s.label}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ) : (
                  <li key={item.href} className="border-b border-white/10">
                    <a
                      href={item.href}
                      {...ExtLinkProps(item.href)}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={`flex items-center gap-2 py-3.5 font-mont text-sm font-semibold uppercase tracking-wide ${
                        isActive(item.href) ? 'text-white' : 'text-white/90 hover:text-white'
                      }`}
                    >
                      {isActive(item.href) && <span aria-hidden="true" className="h-4 w-1 bg-site-red" />}
                      {item.label}
                      {isExternal(item.href) && (
                        <>
                          <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </>
                      )}
                    </a>
                  </li>
                )
              )}
            </ul>
            <a href="/request-quote/" className="site-btn site-btn-red mt-6 w-full">
              Request a quote
            </a>
            <div className="mt-6">
              <SearchForm id="drawer-search" onDone={() => setDrawer(false)} />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};
