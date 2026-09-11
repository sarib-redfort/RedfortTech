import React from 'react';
import { RouterProvider, useRouter } from './context/RouterContext';
import { CMSProvider, useCMS } from './context/CMSContext';
import { IndustriesProvider } from './context/IndustriesContext';
import { ServicesProvider } from './context/ServicesContext';
import { ResourcesProvider } from './context/ResourcesContext';
import { LenisProvider } from './components/LenisProvider';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { ConsultationModal } from './components/ConsultationModal';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { IndustriesPage } from './pages/IndustriesPage';
import { CaseStudiesPage } from './pages/CaseStudiesPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ContactPage } from './pages/ContactPage';

import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { CaseStudyDetailPage } from './pages/CaseStudyDetailPage';
import { ResourceDetailPage } from './pages/ResourceDetailPage';
import { IndustryDetailPage } from './pages/IndustryDetailPage';
import { DedicatedFAQPage } from './pages/DedicatedFAQPage';

import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminLayout } from './admin/AdminLayout';
import { useDocumentMeta } from './hooks/useDocumentMeta';

/** Page titles for the top-level routes, sourced from CMS page records. */
const useRouteMeta = (currentPath: string) => {
  const { cmsData } = useCMS();
  const { settings } = cmsData;

  const byPath: Record<string, { title?: string; description?: string }> = {
    '/': {
      title: settings.seo?.title || undefined,
      description: settings.seo?.description || cmsData.homepage.hero.description,
    },
    '/about': { title: cmsData.aboutPage.heading, description: cmsData.aboutPage.description },
    '/services': {
      title: cmsData.servicesPage.heading,
      description: cmsData.servicesPage.description,
    },
    '/industries': {
      title: cmsData.industriesPage.heading,
      description: cmsData.industriesPage.description,
    },
    '/case-studies': {
      title: cmsData.caseStudiesPage.heading,
      description: cmsData.caseStudiesPage.description,
    },
    '/resources': {
      title: cmsData.resourcesPage.heading,
      description: cmsData.resourcesPage.description,
    },
    '/contact': {
      title: cmsData.contactPage.heading,
      description: cmsData.contactPage.description,
    },
  };

  const meta = byPath[currentPath] ?? {};

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    siteName: settings.companyName,
  });
};

const AppRoutes: React.FC = () => {
  const { currentPath } = useRouter();
  const { isAuthenticated } = useCMS();

  useRouteMeta(currentPath);

  // Admin CMS Route Guard – no Lenis smooth scroll
  if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
    if (!isAuthenticated) {
      return <AdminLoginPage />;
    }
    return <AdminLayout />;
  }

  const renderView = () => {
    if (currentPath === '/') return <HomePage />;
    if (currentPath === '/about') return <AboutPage />;
    if (currentPath === '/contact') return <ContactPage />;

    // Dedicated FAQ pages
    if (currentPath === '/faq' || currentPath.startsWith('/faq/')) {
      const sectionKey = currentPath.replace(/^\/faq\/?/, '') || 'home';
      return <DedicatedFAQPage sectionKey={sectionKey} />;
    }

    // Services & Service Details
    if (currentPath === '/services') return <ServicesPage />;
    if (currentPath.startsWith('/services/')) {
      const id = currentPath.replace('/services/', '');
      return <ServiceDetailPage id={id} />;
    }

    // Industries & Industry Details
    if (currentPath === '/industries') return <IndustriesPage />;
    if (currentPath.startsWith('/industries/')) {
      const id = currentPath.replace('/industries/', '');
      return <IndustryDetailPage id={id} />;
    }

    // Case Studies & Case Study Details
    if (currentPath === '/case-studies') return <CaseStudiesPage />;
    if (currentPath.startsWith('/case-studies/')) {
      const id = currentPath.replace('/case-studies/', '');
      return <CaseStudyDetailPage id={id} />;
    }

    // Resources & Resource Details
    if (currentPath === '/resources') return <ResourcesPage />;
    if (currentPath.startsWith('/resources/')) {
      const id = currentPath.replace('/resources/', '');
      return <ResourceDetailPage id={id} />;
    }

    return <HomePage />;
  };

  return (
    <LenisProvider>
      <div className="flex min-h-screen flex-col bg-paper text-ink">
        <a href="#main-content" className="rf-skip-link">
          Skip to content
        </a>

        <Navbar />

        {/* flex-1 keeps the footer at the bottom on short pages. */}
        <main id="main-content" className="flex-1">
          {renderView()}
        </main>

        <Footer />

        {/* Global Modals */}
        <SearchModal />
        <ConsultationModal />
      </div>
    </LenisProvider>
  );
};

export default function App() {
  return (
    <RouterProvider>
      <CMSProvider>
        <IndustriesProvider>
          <ServicesProvider>
            <ResourcesProvider>
              <AppRoutes />
            </ResourcesProvider>
          </ServicesProvider>
        </IndustriesProvider>
      </CMSProvider>
    </RouterProvider>
  );
}
