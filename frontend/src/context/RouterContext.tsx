import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

interface RouterContextType {
  /** Pathname only, e.g. `/shop/page/2/`. */
  currentPath: string;
  /** Query string including the leading `?`, or `''`. */
  search: string;
  navigate: (path: string, options?: { replace?: boolean; scrollToTop?: boolean }) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isConsultationModalOpen: boolean;
  setIsConsultationModalOpen: (open: boolean) => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

const readLocation = () =>
  typeof window === 'undefined'
    ? { path: '/', search: '' }
    : { path: window.location.pathname || '/', search: window.location.search || '' };

export const RouterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [location, setLocation] = useState(readLocation);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const handlePopState = () => setLocation(readLocation());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (path: string, options?: { replace?: boolean; scrollToTop?: boolean }) => {
      if (typeof window === 'undefined') return;

      if (options?.replace) {
        window.history.replaceState({}, '', path);
      } else {
        window.history.pushState({}, '', path);
      }

      // `path` may carry a query string and/or hash; split it the way the browser does.
      setLocation(readLocation());

      const hash = window.location.hash;
      if (hash) {
        requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
      } else if (options?.scrollToTop !== false) {
        window.scrollTo({ top: 0 });
      }
    },
    []
  );

  return (
    <RouterContext.Provider
      value={{
        currentPath: location.path,
        search: location.search,
        navigate,
        isSearchOpen,
        setIsSearchOpen,
        isConsultationModalOpen,
        setIsConsultationModalOpen,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
};
