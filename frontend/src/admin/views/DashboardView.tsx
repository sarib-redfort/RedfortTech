import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { useRouter } from '../../context/RouterContext';
import { adminApi } from '../../utils/axios';
import {
  Cpu,
  Building2,
  FileText,
  MessageSquareQuote,
  HelpCircle,
  Newspaper,
  ShieldCheck,
  ArrowUpRight,
  Send,
  RefreshCw
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types – backend response for GET /admin/dashboard
// ---------------------------------------------------------------------------
interface DashboardStats {
  trustedCompanies: number;
  services: number;
  industries: number;
  resources: number;
  faqs: number;
  caseStudies: number;
  testimonials: number;
  contacts: number;
}

interface DashboardApiResponse {
  success: boolean;
  data: DashboardStats;
}

export const DashboardView: React.FC = () => {
  const { resetCMS } = useCMS();
  const { navigate } = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  // ---------------------------------------------------------------------------
  // FETCH dashboard counts from backend on mount
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    const fetchDashboard = async () => {
      try {
        setIsLoading(true);
        const response = await adminApi.get<DashboardApiResponse>('/admin/dashboard');
        if (!cancelled && response.data?.data) {
          setStats(response.data.data);
        }
      } catch (err: unknown) {
        // Keep dashboard stable – never crash
        console.warn('Dashboard GET /admin/dashboard – error:', err);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  // Stats definition
  const statsConfig = [
    {
      icon: FileText,
      heading: 'Total Case Studies',
      count: stats?.caseStudies ?? 0,
      desc: 'Published enterprise study records',
      link: '/admin/case-studies-new',
    },
    {
      icon: Cpu,
      heading: 'Total Services',
      count: stats?.services ?? 0,
      desc: 'Active core service offerings',
      link: '/admin/services-cards',
    },
    {
      icon: Newspaper,
      heading: 'Total Resources',
      count: stats?.resources ?? 0,
      desc: 'Engineering whitepapers & blogs',
      link: '/admin/resources-cards',
    },
    {
      icon: Send,
      heading: 'Total Inquiries',
      count: stats?.contacts ?? 0,
      desc: 'Submitted client contact forms',
      link: '/admin/inquiries',
    },
    {
      icon: Building2,
      heading: 'Total Industries',
      count: stats?.industries ?? 0,
      desc: 'Industry vertical cards',
      link: '/admin/industries-cards',
    },
    {
      icon: MessageSquareQuote,
      heading: 'Testimonials',
      count: stats?.testimonials ?? 0,
      desc: 'Client leadership reviews',
      link: '/admin/testimonials',
    },
    {
      icon: HelpCircle,
      heading: 'Total FAQs',
      count: stats?.faqs ?? 0,
      desc: 'Page question & answer records',
      link: '/admin/faq',
    },
    {
      icon: ShieldCheck,
      heading: 'Trusted Partners',
      count: stats?.trustedCompanies ?? 0,
      desc: 'Client partner logos',
      link: '/admin/trusted-by',
    },
  ];

  // ---------------------------------------------------------------------------
  // Loading state – show skeleton (reuses existing project pattern)
  // ---------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-20 bg-neutral-200 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-40 bg-neutral-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">ENTERPRISE CMS</p>
          <h1 className="text-2xl font-black text-black">RedFort.Tech Admin Dashboard</h1>
          <p className="text-xs text-neutral-600 mt-1">
            Real-time management overview and quick actions for RedFort.Tech enterprise platform.
          </p>
        </div>
      </div>

      {/* Grid of Key Stat Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsConfig.map((stat, idx) => {
          const IconComp = stat.icon;
          return (
            <div
              key={idx}
              onClick={() => navigate(stat.link)}
              className="group cursor-pointer bg-white rounded-xl border border-neutral-200 p-5 hover:border-red-600 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-lg bg-neutral-100 text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors">
                  <IconComp className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-red-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div>
                <span className="block text-3xl font-extrabold font-mono text-black group-hover:text-red-600 transition-colors">
                  {stat.count}
                </span>
                <h2 className="text-sm font-bold text-neutral-900 mt-1">{stat.heading}</h2>
                <p className="text-[11px] text-neutral-500 mt-0.5 leading-snug">{stat.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};