import React, { useState, useEffect, useRef } from 'react';
import { useCMS } from '../../context/CMSContext';
import { useRouter } from '../../context/RouterContext';
import {
  Search,
  X,
  Clock,
  ArrowRight,
  FileText,
  Cpu,
  Building2,
  Newspaper,
  MessageSquareQuote,
  HelpCircle,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';

interface SearchResultItem {
  id: string;
  title: string;
  category: 'Page' | 'Service' | 'Industry' | 'Case Study' | 'Blog' | 'Testimonial' | 'FAQ' | 'Media' | 'Card';
  path: string;
  snippet?: string;
}

export const GlobalSearch: React.FC = () => {
  const { cmsData } = useCMS();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('redfort_cms_recent_searches');
      return saved ? JSON.parse(saved) : ['Services Cards', 'Resources Cards', 'FAQ Manager'];
    } catch {
      return ['Services Cards', 'Resources Cards', 'FAQ Manager'];
    }
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside listener to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const saveRecentSearch = (term: string) => {
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem('redfort_cms_recent_searches', JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('redfort_cms_recent_searches');
    } catch {
      // Ignore
    }
  };

  // Build searchable index of static CMS pages & dynamic items
  const getAllSearchItems = (): SearchResultItem[] => {
    const items: SearchResultItem[] = [
      // Navigation Pages
      { id: 'p-dashboard', title: 'Dashboard', category: 'Page', path: '/admin/dashboard', snippet: 'CMS activity overview and quick stats' },
      { id: 'p-homepage', title: 'Homepage Editor', category: 'Page', path: '/admin/homepage', snippet: 'Hero banner, headings, and main intro' },
      { id: 'p-trusted-by', title: 'Trusted By Cards', category: 'Card', path: '/admin/trusted-by', snippet: 'Client company partner names' },
      { id: 'p-about-page', title: 'About Page Editor', category: 'Page', path: '/admin/about-page', snippet: 'Company story, mission, and stats' },
      { id: 'p-about-cards', title: 'About Cards', category: 'Card', path: '/admin/about-cards', snippet: 'Company milestone cards' },
      { id: 'p-services-page', title: 'Services Page Editor', category: 'Page', path: '/admin/services-page', snippet: 'Service offerings section header' },
      { id: 'p-services-cards', title: 'Services Cards', category: 'Service', path: '/admin/services-cards', snippet: 'Manage engineering services & capabilities' },
      { id: 'p-industries-page', title: 'Industries Page Editor', category: 'Page', path: '/admin/industries-page', snippet: 'Industry verticals section header' },
      { id: 'p-industries-cards', title: 'Industries Cards', category: 'Industry', path: '/admin/industries-cards', snippet: 'FinTech, Healthcare, Logistics vertical cards' },
      { id: 'p-case-page', title: 'Case Studies Page Editor', category: 'Page', path: '/admin/case-studies-page', snippet: 'Client success stories heading text' },
      { id: 'p-case-cards', title: 'Case Studies Cards', category: 'Case Study', path: '/admin/case-studies-new', snippet: 'Enterprise case study portfolio cards' },
      { id: 'p-testimonials-cards', title: 'Testimonials Cards', category: 'Testimonial', path: '/admin/testimonials', snippet: 'Executive feedback & client quote cards' },
      { id: 'p-resources-page', title: 'Resources Page Editor', category: 'Page', path: '/admin/resources-page', snippet: 'Insights & articles header text' },
      { id: 'p-resources-cards', title: 'Resources Cards', category: 'Card', path: '/admin/resources-cards', snippet: 'Resource center card list' },
      { id: 'p-why-choose-us', title: 'Why Choose Us Cards', category: 'Card', path: '/admin/why-choose-us', snippet: 'Differentiator pillars shown on the homepage' },
      { id: 'p-engagement-models', title: 'Engagement Models', category: 'Card', path: '/admin/engagement-models', snippet: 'Delivery and contracting options' },
      { id: 'p-faq', title: 'FAQ Manager', category: 'FAQ', path: '/admin/faq', snippet: 'Global repository of questions and answers' },
      { id: 'p-contact', title: 'Contact Inquiries', category: 'Page', path: '/admin/contact', snippet: 'Submitted client contact forms' },
      { id: 'p-media', title: 'Media Library', category: 'Card', path: '/admin/media', snippet: 'Uploaded images and reusable asset URLs' },
      { id: 'p-users', title: 'Admin Users', category: 'Page', path: '/admin/users', snippet: 'CMS operator accounts, roles and access' },
      { id: 'p-settings', title: 'Website Settings', category: 'Page', path: '/admin/settings', snippet: 'Company contact details, social links and SEO' },
    ];

    // Add Dynamic Services
    (cmsData.servicesCards || []).forEach((s) => {
      items.push({
        id: `s-${s.id}`,
        title: s.title,
        category: 'Service',
        path: '/admin/services-cards',
        snippet: (s.tags || []).join(', '),
      });
    });

    // Add Dynamic Industries
    (cmsData.industriesCards || []).forEach((ind) => {
      items.push({
        id: `ind-${ind.id}`,
        title: ind.name,
        category: 'Industry',
        path: '/admin/industries-cards',
        snippet: ind.tagline || ind.description,
      });
    });

    // Add Dynamic Case Studies
    (cmsData.caseStudiesCards || []).forEach((cs) => {
      items.push({
        id: `cs-${cs.id}`,
        title: cs.title,
        category: 'Case Study',
        path: '/admin/case-studies-new',
        snippet: `${cs.client} (${cs.industry}) - ${cs.summary}`,
      });
    });

    // Add Dynamic Blogs
    (cmsData.blogsCards || []).forEach((b) => {
      items.push({
        id: `b-${b.id}`,
        title: b.title,
        category: 'Blog',
        path: '/admin/resources-cards',
        snippet: (b.tags || []).join(', ') || b.summary,
      });
    });

    // Add Dynamic Testimonials
    (cmsData.testimonialsCards || []).forEach((t) => {
      items.push({
        id: `t-${t.id}`,
        title: `${t.author} (${t.company})`,
        category: 'Testimonial',
        path: '/admin/testimonials-cards',
        snippet: `"${t.quote}"`,
      });
    });

    // Add Dynamic FAQs
    (cmsData.faqs || []).forEach((faq) => {
      items.push({
        id: `faq-${faq.id}`,
        title: faq.question,
        category: 'FAQ',
        path: '/admin/faq',
        snippet: faq.answer,
      });
    });

    return items;
  };

  const allItems = getAllSearchItems();

  const filteredResults = query.trim()
    ? allItems.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase()) ||
          (item.snippet && item.snippet.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 12)
    : [];

  const handleSelectResult = (path: string, title: string) => {
    saveRecentSearch(title);
    setQuery('');
    setIsOpen(false);
    navigate(path);
  };

  const getCategoryBadge = (cat: SearchResultItem['category']) => {
    switch (cat) {
      case 'Page':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-neutral-100 text-neutral-700">PAGE</span>;
      case 'Service':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">SERVICE</span>;
      case 'Industry':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 text-blue-600 border border-blue-200">INDUSTRY</span>;
      case 'Case Study':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-50 text-purple-600 border border-purple-200">CASE STUDY</span>;
      case 'Blog':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">BLOG</span>;
      case 'Testimonial':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-50 text-amber-600 border border-amber-200">TESTIMONIAL</span>;
      case 'FAQ':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 text-indigo-600 border border-indigo-200">FAQ</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-neutral-200 text-neutral-800">CARD</span>;
    }
  };

  return (
    <div className="relative w-full max-w-md lg:max-w-lg">
      {/* Search Input Bar */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder="Search CMS pages, cards, services, resources..."
          className="w-full pl-10 pr-20 py-2 rounded-xl bg-neutral-100 border border-neutral-200 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white transition-all shadow-inner"
        />

        {query ? (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-3 p-1 rounded-md text-neutral-400 hover:text-black"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="absolute right-3 pointer-events-none hidden sm:flex items-center gap-1 bg-white border border-neutral-200 px-1.5 py-0.5 rounded text-[10px] font-mono text-neutral-400 font-bold">
            <span>⌘</span>
            <span>K</span>
          </div>
        )}
      </div>

      {/* Live Search Results Dropdown / Modal */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute left-0 right-0 top-12 bg-white rounded-2xl border border-neutral-200 shadow-2xl z-50 overflow-hidden max-h-[80vh] flex flex-col animate-fadeIn"
        >
          {/* Active Query Results */}
          {query.trim() ? (
            <div className="overflow-y-auto p-2 divide-y divide-neutral-100">
              {filteredResults.length > 0 ? (
                <div>
                  <div className="px-3 py-2 text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest flex items-center justify-between">
                    <span>MATCHING CMS RESULTS ({filteredResults.length})</span>
                    <span>ENTER TO SELECT</span>
                  </div>
                  {filteredResults.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectResult(item.path, item.title)}
                      className="w-full px-3 py-2.5 rounded-xl text-left hover:bg-neutral-50 transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          {getCategoryBadge(item.category)}
                          <span className="text-xs font-bold text-black truncate group-hover:text-red-600 transition-colors">
                            {item.title}
                          </span>
                        </div>
                        {item.snippet && (
                          <p className="text-[11px] text-neutral-500 truncate font-mono">{item.snippet}</p>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-red-600 transition-colors flex-shrink-0" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-neutral-500">
                  <Search className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-black font-mono">No matching CMS results found</p>
                  <p className="text-[11px] text-neutral-500 mt-1">Try searching for "Services" or "Resources"</p>
                </div>
              )}
            </div>
          ) : (
            /* Default Suggestions & Recent Searches */
            <div className="p-4 space-y-4">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>RECENT SEARCHES</span>
                    </span>
                    <button onClick={clearRecentSearches} className="text-neutral-400 hover:text-red-600 text-[10px]">
                      CLEAR
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setQuery(term);
                          inputRef.current?.focus();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-xs text-neutral-700 font-mono font-medium transition-colors flex items-center gap-1"
                      >
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Navigation Suggestions */}
              <div>
                <p className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-2">
                  SUGGESTED CMS SECTIONS
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Services Cards', path: '/admin/services-cards', icon: Cpu },
                    { label: 'Resources Cards', path: '/admin/resources-cards', icon: BookOpen },
                    { label: 'Case Studies Cards', path: '/admin/case-studies-new', icon: FileText },
                    { label: 'Industries Cards', path: '/admin/industries-cards', icon: Building2 },
                    { label: 'Testimonials Cards', path: '/admin/testimonials-cards', icon: MessageSquareQuote },
                    { label: 'FAQ Manager', path: '/admin/faq', icon: HelpCircle },
                  ].map((sugg, i) => {
                    const IconC = sugg.icon;
                    return (
                      <button
                        key={i}
                        onClick={() => handleSelectResult(sugg.path, sugg.label)}
                        className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:border-red-600 hover:bg-white text-left transition-all flex items-center gap-2 group"
                      >
                        <IconC className="w-4 h-4 text-neutral-500 group-hover:text-red-600 flex-shrink-0" />
                        <span className="text-xs font-bold text-black truncate group-hover:text-red-600">{sugg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
