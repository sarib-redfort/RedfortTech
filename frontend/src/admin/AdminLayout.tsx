import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { useRouter } from '../context/RouterContext';
import { GlobalSearch } from './components/GlobalSearch';
import {
  LayoutDashboard,
  Home,
  ShieldCheck,
  Cpu,
  Building2,
  MessageSquareQuote,
  Newspaper,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Info,
  Users,
  Briefcase,
  BookOpen,
  Award,
  Handshake,
  Image,
  Settings,
} from 'lucide-react';

// Views
import { DashboardView } from './views/DashboardView';
import { HomepageView } from './views/HomepageView';
import { TrustedByView } from './views/TrustedByView';
import { AboutPageView } from './views/AboutPageView';
import { AboutCardsView } from './views/AboutCardsView';
import { ServicesPageView } from './views/ServicesPageView';
import { ServicesCardsView } from './views/ServicesCardsView';
import { WhyChooseUsView } from './views/WhyChooseUsView';
import { EngagementModelsView } from './views/EngagementModelsView';
import { IndustriesPageView } from './views/IndustriesPageView';
import { IndustriesCardsView } from './views/IndustriesCardsView';
import { CaseStudiesPageView } from './views/CaseStudiesPageView';
import { TestimonialsView } from './views/TestimonialsView';
import { CaseStudiesNewView } from './views/CaseStudiesNewView';
import { ResourcesPageView } from './views/ResourcesPageView';
import { ResourcesCardsView } from './views/ResourcesCardsView';
import { FAQView } from './views/FAQView';
import { ContactView } from './views/ContactView';
import { MediaLibraryView } from './views/MediaLibraryView';
import { SettingsView } from './views/SettingsView';
import { UsersView } from './views/UsersView';

export const AdminLayout: React.FC = () => {
  const { logout } = useCMS();
  const { currentPath, navigate } = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Homepage', path: '/admin/homepage', icon: Home },
    { label: 'Trusted By Cards', path: '/admin/trusted-by', icon: ShieldCheck },
    { label: 'About Page', path: '/admin/about-page', icon: Info },
    { label: 'About Cards', path: '/admin/about-cards', icon: Users },
    { label: 'Services Page', path: '/admin/services-page', icon: Briefcase },
    { label: 'Services Cards', path: '/admin/services-cards', icon: Cpu },
    { label: 'Industries Page', path: '/admin/industries-page', icon: Building2 },
    { label: 'Industries Cards', path: '/admin/industries-cards', icon: Building2 },
    { label: 'Resources Page', path: '/admin/resources-page', icon: BookOpen },
    { label: 'Resources Cards', path: '/admin/resources-cards', icon: Newspaper },
    { label: 'Case Studies Page', path: '/admin/case-studies-page', icon: Briefcase },
    { label: 'Case Studies', path: '/admin/case-studies-new', icon: Briefcase },
    { label: 'Why Choose Us', path: '/admin/why-choose-us', icon: Award },
    { label: 'Engagement Models', path: '/admin/engagement-models', icon: Handshake },
    { label: 'Testimonials', path: '/admin/testimonials', icon: MessageSquareQuote },
    { label: 'Contact', path: '/admin/contact', icon: MessageSquareQuote },
    { label: 'FAQ Manager', path: '/admin/faq', icon: HelpCircle },
    { label: 'Media Library', path: '/admin/media', icon: Image },
    { label: 'Admin Users', path: '/admin/users', icon: Users },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin');
  };

  // Determine active view component
  const renderActiveView = () => {
    switch (currentPath) {
      case '/admin':
      case '/admin/dashboard':
        return <DashboardView />;
      case '/admin/homepage':
        return <HomepageView />;
      case '/admin/trusted-by':
        return <TrustedByView />;
      case '/admin/about-page':
        return <AboutPageView />;
      case '/admin/about-cards':
        return <AboutCardsView />;
      case '/admin/services-page':
        return <ServicesPageView />;
      case '/admin/services':
      case '/admin/services-cards':
        return <ServicesCardsView />;
      case '/admin/why-choose-us':
      case '/admin/why-choose-us-cards':
        return <WhyChooseUsView />;
      case '/admin/engagement-models':
      case '/admin/engagement-models-cards':
        return <EngagementModelsView />;
      case '/admin/industries-page':
        return <IndustriesPageView />;
      case '/admin/industries':
      case '/admin/industries-cards':
        return <IndustriesCardsView />;
      case '/admin/case-studies-page':
        return <CaseStudiesPageView />;
      case '/admin/testimonials':
      case '/admin/testimonials-cards':
        return <TestimonialsView />;
      // The card editors all live at one canonical path; the older aliases
      // redirect here so existing links keep working.
      case '/admin/case-studies':
      case '/admin/case-studies-cards':
      case '/admin/case-studies-new':
        return <CaseStudiesNewView />;
      case '/admin/resources-page':
        return <ResourcesPageView />;
      case '/admin/resources-cards':
      case '/admin/blogs':
      case '/admin/blog-categories':
        return <ResourcesCardsView />;
      case '/admin/faq':
        return <FAQView />;
      case '/admin/contact':
      case '/admin/inquiries':
        return <ContactView />;
      case '/admin/media':
        return <MediaLibraryView />;
      case '/admin/users':
        return <UsersView />;
      case '/admin/settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="h-screen w-screen bg-neutral-100 flex font-sans text-neutral-900">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-black text-white border-r border-neutral-900 h-screen z-20 flex-shrink-0">
        {/* Sidebar Brand Header */}
        <div className="p-6 border-b border-neutral-900 flex items-center justify-between flex-shrink-0">
          <div>
            <span className="font-mono font-black text-lg text-white uppercase tracking-tight block">
              REDFORT<span className="text-red-600">.TECH</span>
            </span>
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block mt-0.5">
              ENTERPRISE CMS
            </span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
        </div>

        {/* Sidebar Menu Items - Independent Scroll Container */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-1 min-h-0 overscroll-contain">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = currentPath === item.path || (item.path === '/admin/dashboard' && currentPath === '/admin');
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-200 text-left ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <IconComp className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-neutral-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer / Logout */}
        <div className="p-4 border-t border-neutral-900 flex-shrink-0 bg-black">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold text-neutral-400 hover:text-red-500 hover:bg-neutral-900 transition-all text-left"
          >
            <LogOut className="w-4 h-4 text-neutral-500 flex-shrink-0" />
            <span>LOGOUT ADMIN</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/80 lg:hidden" onClick={() => setMobileSidebarOpen(false)}>
          <div
            className="w-72 bg-black text-white h-full border-r border-neutral-900 flex flex-col p-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-neutral-900 mb-4 flex-shrink-0">
              <span className="font-mono font-black text-white">REDFORT.TECH CMS</span>
              <button onClick={() => setMobileSidebarOpen(false)} className="p-1 text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 min-h-0 overscroll-contain">
              {navItems.map((item) => {
                const IconComp = item.icon;
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all text-left ${
                      isActive ? 'bg-red-600 text-white' : 'text-neutral-400 hover:bg-neutral-900'
                    }`}
                  >
                    <IconComp className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="pt-4 border-t border-neutral-900 mt-auto flex-shrink-0 bg-black">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold text-neutral-400 hover:text-red-500"
              >
                <LogOut className="w-4 h-4 flex-shrink-0" />
                <span>LOGOUT ADMIN</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area - Independent Scroll Container */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto min-w-0 overscroll-contain">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 flex-shrink-0 gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-neutral-100 text-black hover:bg-neutral-200 flex-shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-widest hidden xl:inline">
              REDFORT.TECH CMS
            </span>
          </div>

          {/* Global Search Bar Replacing Public Site Shortcut */}
          <div className="flex-1 max-w-lg flex justify-end sm:justify-center">
            <GlobalSearch />
          </div>
        </header>

        {/* Dynamic Admin View */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">{renderActiveView()}</main>
      </div>
    </div>
  );
};
