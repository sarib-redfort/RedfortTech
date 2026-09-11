import React, { useState, useEffect } from 'react';
import { useRouter } from '../context/RouterContext';
import { publicApi } from '../utils/axios';
import { Search, X, ArrowUpRight, Cpu, FileText, Building2, BookOpen } from 'lucide-react';
import { extractData, str, strList, stripHtml, truncate } from '../utils/api';

// A single searchable entry, normalised across every content type.
interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  keywords: string;
}

interface SearchGroup {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  entries: SearchEntry[];
}

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState<SearchGroup[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Keyboard shortcut Cmd+K / Ctrl+K, and ESC to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  // Build the search index from live CMS content the first time the modal opens.
  useEffect(() => {
    if (!isSearchOpen || hasLoaded) return;

    const buildIndex = async () => {
      setIsLoading(true);
      try {
        const [services, industries, caseStudies, resources] = await Promise.all([
          publicApi.get('/public/services').catch(() => null),
          publicApi.get('/public/industries').catch(() => null),
          publicApi.get('/public/case-studies').catch(() => null),
          publicApi.get('/public/resources').catch(() => null),
        ]);

        const serviceEntries: SearchEntry[] = extractData(services?.data).map((item) => {
          const categories = strList(item.categories);
          return {
            id: str(item.id),
            title: str(item.title),
            subtitle: categories.join(' • ') || truncate(stripHtml(str(item.content)), 80),
            path: `/services/${str(item.id)}`,
            keywords: [str(item.title), ...categories, stripHtml(str(item.content))].join(' ').toLowerCase(),
          };
        });

        const industryEntries: SearchEntry[] = extractData(industries?.data).map((item) => {
          const categories = strList(item.categories);
          return {
            id: str(item.id),
            title: str(item.title) || str(item.name),
            subtitle: categories.join(' • ') || truncate(stripHtml(str(item.content)), 80),
            path: `/industries/${str(item.id)}`,
            keywords: [str(item.title), str(item.name), ...categories, stripHtml(str(item.content))]
              .join(' ')
              .toLowerCase(),
          };
        });

        const caseStudyEntries: SearchEntry[] = extractData(caseStudies?.data).map((item) => ({
          id: str(item.id),
          title: str(item.title),
          subtitle: str(item.role) || truncate(stripHtml(str(item.content)), 80),
          path: `/case-studies/${str(item.id)}`,
          keywords: [str(item.title), str(item.role), stripHtml(str(item.content))].join(' ').toLowerCase(),
        }));

        const resourceEntries: SearchEntry[] = extractData(resources?.data).map((item) => {
          const categories = strList(item.categories);
          const author = str(item.authorName);
          return {
            id: str(item.id),
            title: str(item.resourceTitle) || str(item.title),
            subtitle: [categories.join(' • '), author].filter(Boolean).join(' • '),
            path: `/resources/${str(item.id)}`,
            keywords: [str(item.resourceTitle), str(item.title), author, ...categories, stripHtml(str(item.content))]
              .join(' ')
              .toLowerCase(),
          };
        });

        setGroups([
          { label: 'Capabilities & Services', icon: Cpu, entries: serviceEntries },
          { label: 'Industries', icon: Building2, entries: industryEntries },
          { label: 'Case Studies', icon: FileText, entries: caseStudyEntries },
          { label: 'Technical Research & Articles', icon: BookOpen, entries: resourceEntries },
        ]);
      } finally {
        setIsLoading(false);
        setHasLoaded(true);
      }
    };

    buildIndex();
  }, [isSearchOpen, hasLoaded]);

  if (!isSearchOpen) return null;

  const q = query.toLowerCase().trim();

  // With no query, preview the first few of each group; otherwise filter on the keyword blob.
  const visibleGroups = groups
    .map((group) => {
      // Discard unusable records first; taking the preview slice before this
      // could drop a whole group when the leading records lack an id or title.
      const usable = group.entries.filter((e) => e.id && e.title);
      return {
        ...group,
        entries: q ? usable.filter((e) => e.keywords.includes(q)) : usable.slice(0, 3),
      };
    })
    .filter((group) => group.entries.length > 0);

  const hasResults = visibleGroups.length > 0;

  const goTo = (path: string) => {
    setIsSearchOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 p-4">
      <div className="relative w-full max-w-2xl bg-neutral-900 rounded-2xl border border-neutral-800 shadow-2xl overflow-hidden text-white my-auto">
        {/* Input Bar */}
        <div className="p-4 border-b border-neutral-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-red-500" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Services, Industries, Case Studies, Articles..."
            className="w-full bg-transparent text-sm font-medium text-white placeholder-neutral-500 focus:outline-none"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Results Container */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-6 divide-y divide-neutral-800">
          {isLoading && (
            <p className="py-6 text-center text-xs font-mono text-neutral-500">Building search index...</p>
          )}

          {!isLoading && !hasResults && (
            <p className="py-6 text-center text-xs font-mono text-neutral-500">
              {q ? `No matches for "${query}"` : 'No content published yet.'}
            </p>
          )}

          {!isLoading &&
            visibleGroups.map((group) => {
              const GroupIcon = group.icon;
              return (
                <div key={group.label} className="space-y-2 pt-2">
                  <p className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
                    <GroupIcon className="w-3.5 h-3.5" />
                    <span>{group.label}</span>
                  </p>
                  <div className="space-y-1">
                    {group.entries.map((entry) => (
                      <button
                        key={entry.id}
                        onClick={() => goTo(entry.path)}
                        className="w-full text-left p-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 transition-colors flex items-center justify-between group"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white group-hover:text-red-400 truncate">
                            {entry.title}
                          </p>
                          {entry.subtitle && (
                            <p className="text-[10px] text-neutral-400 line-clamp-1">{entry.subtitle}</p>
                          )}
                        </div>
                        <ArrowUpRight className="w-4 h-4 shrink-0 text-neutral-500 group-hover:text-white" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>

        <div className="p-3 bg-neutral-950 border-t border-neutral-800 text-[10px] font-mono text-neutral-500 text-center flex items-center justify-between">
          <span>Press ESC to close</span>
          <span>RedFort.Tech Knowledge Index</span>
        </div>
      </div>
    </div>
  );
};
