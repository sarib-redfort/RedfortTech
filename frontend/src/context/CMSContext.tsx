import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import {
  ServiceItem,
  CaseStudy,
  Industry,
  EngagementModel,
  ResourceBlog,
  Testimonial,
  FAQItem,
  OfficeLocation,
} from '../types';
import heroOfficeImg from '../assets/images/hero_office_workspace_1785247724174.jpg';
import { loginApi, saveAuthData, clearAuthData, getAccessToken, isTokenExpired, logout as authLogout } from '../utils/auth';
import { publicApi } from '../utils/axios';
import { extractOne } from '../utils/api';

export interface TrustedByCard {
  id: string;
  logo: string;
  companyName: string;
  websiteLink: string;
  sector?: string;
}

export interface WhyChooseUsCard {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface MediaItem {
  id: string;
  url: string;
  name: string;
  uploadedAt: string;
  size?: string;
}

export interface AboutCard {
  id: string;
  image: string;
  heading: string;
  description: string;
}

export interface CMSData {
  homepage: {
    hero: {
      heading: string;
      description: string;
      heroImage: string;
    };
    trustedBy: {
      heading: string;
      description: string;
    };
    about: {
      heading: string;
      description: string;
      image: string;
    };
    services: {
      heading: string;
      description: string;
    };
    whyChooseUs: {
      heading: string;
      description: string;
      counterNumbers: {
        globalClients: string;
        countriesActive: string;
        engineersCount: string;
        uptimeSLA: string;
      };
    };
    engagementModels: {
      heading: string;
      description: string;
    };
    industries: {
      heading: string;
      description: string;
    };
    caseStudies: {
      heading: string;
      description: string;
    };
    testimonials: {
      heading: string;
      description: string;
    };
    blogs: {
      heading: string;
      description: string;
    };
    faq: {
      heading: string;
      description: string;
    };
    contact: {
      heading: string;
      description: string;
    };
  };
  aboutPage: {
    heading: string;
    description: string;
    missionHeading: string;
    missionDescription: string;
    missionImage: string;
  };
  aboutCards: AboutCard[];
  servicesPage: {
    heading: string;
    description: string;
  };
  industriesPage: {
    heading: string;
    description: string;
  };
  caseStudiesPage: {
    heading: string;
    description: string;
  };
  resourcesPage: {
    heading: string;
    description: string;
  };
  contactPage: {
    heading: string;
    description: string;
  };
  trustedByCards: TrustedByCard[];
  servicesCards: ServiceItem[];
  whyChooseUsCards: WhyChooseUsCard[];
  engagementModelsCards: EngagementModel[];
  industriesCards: Industry[];
  caseStudiesCards: CaseStudy[];
  testimonialsCards: Testimonial[];
  blogsCards: ResourceBlog[];
  faqs: FAQItem[];
  mediaLibrary: MediaItem[];
  settings: {
    companyName: string;
    logo: string;
    favicon: string;
    email: string;
    phone: string;
    address: string;
    socialLinks: {
      linkedin: string;
      twitter: string;
      github: string;
    };
    seo: {
      title: string;
      description: string;
    };
  };
}

/**
 * Shape-complete starting value, used before the CMS responds and for any
 * field an endpoint does not return.
 *
 * The copy mirrors what is published, so the brief moment before hydration
 * shows the same words rather than different ones. Every list is empty on
 * purpose: sections that have no records hide themselves, which is the honest
 * empty state. Sample clients, people and metrics used to live here and were
 * being rendered as though they were real.
 */
const DEFAULT_CMS_DATA: CMSData = {
  homepage: {
    hero: {
      heading: 'Scale your engineering team without the hiring delay',
      description:
        'RedFortTech places pre-vetted software, AI, cloud and security specialists inside your team — a single specialist or a full delivery squad, working to your process from day one.',
      heroImage: heroOfficeImg,
    },
    trustedBy: {
      heading: 'Teams we work with',
      description:
        'We support engineering organisations across healthcare, financial services, SaaS and logistics.',
    },
    about: {
      heading: 'The staff augmentation division of RedFort Group',
      description:
        'RedFortTech provides highly skilled technology professionals to organisations that need additional expertise, faster delivery, or a dedicated development team. Whether you need one specialist or an entire project team, we help you scale your workforce quickly with experienced people.',
      image: '',
    },
    services: {
      heading: 'The roles we staff',
      description:
        'Five specialist practices covering the engineering, data, infrastructure, security and delivery roles teams most often need to fill.',
    },
    whyChooseUs: {
      heading: 'Why teams choose RedFortTech',
      description:
        'You get experienced engineers without a lengthy recruitment cycle, and the flexibility to scale the team up or down as the work changes.',
      counterNumbers: {
        globalClients: '',
        countriesActive: '',
        engineersCount: '',
        uptimeSLA: '',
      },
    },
    engagementModels: {
      heading: 'Ways to work with us',
      description:
        'Pick the model that fits how your team is structured and how the work is scoped.',
    },
    industries: {
      heading: 'Industries we serve',
      description:
        'We place engineers into regulated and high-scale environments where domain context matters.',
    },
    caseStudies: {
      heading: 'Selected work',
      description: 'Examples of teams we have built and what they delivered.',
    },
    testimonials: {
      heading: 'What clients say',
      description: 'Feedback from the engineering and delivery leaders we work with.',
    },
    blogs: {
      heading: 'Insights',
      description: 'Notes on hiring, team structure and delivery from our engineering leads.',
    },
    faq: {
      heading: 'Questions, answered',
      description: 'How engagements start, how vetting works, and what it costs.',
    },
    contact: {
      heading: 'Tell us which roles you need',
      description:
        'Send us the skills and start date you have in mind. We will come back with available profiles and a timeline.',
    },
  },
  aboutPage: {
    heading: 'Engineering talent, matched to your team',
    description:
      'RedFortTech is the staff augmentation and talent solutions division of RedFort Group. We focus on placing skilled technology professionals into organisations that need extra capacity, specialist expertise, or a dedicated delivery team.',
    missionHeading: 'How we work',
    missionDescription:
      'We shortlist from a pre-vetted bench, introduce candidates who match your stack and ways of working, and stay involved after placement so the engagement keeps delivering. You keep full control of direction, code and IP.',
    missionImage: '',
  },
  aboutCards: [],
  servicesPage: {
    heading: 'The roles we staff',
    description:
      'Five specialist practices covering the engineering, data, infrastructure, security and delivery roles teams most often need to fill.',
  },
  industriesPage: {
    heading: 'Industries we serve',
    description:
      'We place engineers into regulated and high-scale environments where domain context matters.',
  },
  caseStudiesPage: {
    heading: 'Selected work',
    description: 'Examples of teams we have built and what they delivered.',
  },
  resourcesPage: {
    heading: 'Insights',
    description: 'Notes on hiring, team structure and delivery from our engineering leads.',
  },
  contactPage: {
    heading: 'Tell us which roles you need',
    description:
      'Send us the skills and start date you have in mind. We will come back with available profiles and a timeline.',
  },
  trustedByCards: [],
  servicesCards: [],
  whyChooseUsCards: [],
  engagementModelsCards: [],
  industriesCards: [],
  caseStudiesCards: [],
  testimonialsCards: [],
  blogsCards: [],
  faqs: [],
  mediaLibrary: [],
  settings: {
    companyName: 'RedFort Technologies',
    logo: '',
    favicon: '/favicon.ico',
    email: 'contact@redfort.tech',
    phone: '+971 4 312 8900',
    address: 'Business Bay, Dubai, UAE',
    socialLinks: {
      linkedin: '',
      twitter: '',
      github: '',
    },
    seo: {
      title: 'RedFort Technologies | Technology staff augmentation',
      description:
        'Hire pre-vetted software, AI, cloud and security engineers. RedFortTech places specialists and full delivery squads into your team.',
    },
  },
};

interface CMSContextType {
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  cmsData: CMSData;
  updateHomepage: (homepageData: Partial<CMSData['homepage']>) => void;
  updateAboutPage: (aboutPageData: Partial<CMSData['aboutPage']>) => void;
  updateAboutCards: (cards: AboutCard[]) => void;
  updateServicesPage: (servicesPageData: Partial<CMSData['servicesPage']>) => void;
  updateIndustriesPage: (industriesPageData: Partial<CMSData['industriesPage']>) => void;
  updateCaseStudiesPage: (caseStudiesPageData: Partial<CMSData['caseStudiesPage']>) => void;
  updateResourcesPage: (resourcesPageData: Partial<CMSData['resourcesPage']>) => void;
  updateContactPage: (contactPageData: Partial<CMSData['contactPage']>) => void;
  updateSettings: (settingsData: Partial<CMSData['settings']>) => void;
  // Collection CRUD
  updateTrustedByCards: (cards: TrustedByCard[]) => void;
  updateServicesCards: (services: ServiceItem[]) => void;
  updateWhyChooseUsCards: (cards: WhyChooseUsCard[]) => void;
  updateEngagementModelsCards: (models: EngagementModel[]) => void;
  updateIndustriesCards: (industries: Industry[]) => void;
  updateCaseStudiesCards: (studies: CaseStudy[]) => void;
  updateTestimonialsCards: (testimonials: Testimonial[]) => void;
  updateBlogsCards: (blogs: ResourceBlog[]) => void;
  updateFaqs: (faqs: FAQItem[]) => void;
  // Media library
  addMediaItem: (media: MediaItem) => void;
  deleteMediaItem: (id: string) => void;
  resetCMS: () => void;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

// Bumped from v2: a browser that visited before this release still holds the
// sample clients, people and metrics that used to ship as defaults, and the
// merge below is shallow, so a new key is what actually drops them.
const LOCAL_STORAGE_KEY = 'redfort_cms_data_v3';

export const CMSProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [cmsData, setCmsData] = useState<CMSData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        try {
          return { ...DEFAULT_CMS_DATA, ...JSON.parse(saved) };
        } catch (err) {
          console.error('Failed to parse saved CMS data:', err);
        }
      }
    }
    return DEFAULT_CMS_DATA;
  });

  // Check for existing valid auth session on mount
  useEffect(() => {
    const token = getAccessToken();
    if (token && !isTokenExpired()) {
      setIsAuthenticated(true);
    } else {
      clearAuthData();
      setIsAuthenticated(false);
    }
  }, []);

  // Load site settings from the CMS so the header, footer and contact details
  // reflect what is saved in the Settings screen rather than the built-in
  // defaults. Nothing fetched this previously, so those values were static.
  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/settings')
      .then((response) => {
        if (cancelled) return;
        const record = extractOne(response.data);
        if (!record) return;

        setCmsData((prev) => ({
          ...prev,
          settings: {
            ...prev.settings,
            companyName: (record.companyName as string) || prev.settings.companyName,
            logo: (record.logo as string) || prev.settings.logo,
            favicon: (record.favicon as string) || prev.settings.favicon,
            email: (record.email as string) || prev.settings.email,
            phone: (record.phone as string) || prev.settings.phone,
            address: (record.address as string) || prev.settings.address,
            socialLinks: {
              // Fall back to the existing values, consistent with the other
              // fields, so a settings record that omits a URL does not clear it.
              linkedin: (record.linkedinUrl as string) || prev.settings.socialLinks.linkedin,
              twitter: (record.twitterUrl as string) || prev.settings.socialLinks.twitter,
              github: (record.githubUrl as string) || prev.settings.socialLinks.github,
            },
            seo: {
              title: (record.seoTitle as string) || prev.settings.seo.title,
              description: (record.seoDescription as string) || prev.settings.seo.description,
            },
          },
        }));
      })
      .catch(() => {
        /* Keep the defaults when settings have not been saved yet. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Persist CMS data updates to localStorage
  /** Writes to localStorage without touching React state. */
  const persistCMSData = (newData: CMSData) => {
    if (typeof window === 'undefined') return;
    try {
      const json = JSON.stringify(newData);
      if (json.length / 1024 > 500) {
        console.warn('CMS data is getting large (>500KB). Consider optimizing stored data.');
      }
      localStorage.setItem(LOCAL_STORAGE_KEY, json);
    } catch (err: any) {
      console.error('Failed to save CMS data to localStorage:', err);
      if (err.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded. Try clearing old data or reducing image storage.');
      }
    }
  };

  const saveCMSData = (newData: CMSData) => {
    setCmsData(newData);
    persistCMSData(newData);
  };

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await loginApi(email, password);
      saveAuthData(response.accessToken, response.user);
      setIsAuthenticated(true);
      return true;
    } catch (err: unknown) {
      console.error('Login failed:', err);
      setIsAuthenticated(false);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    authLogout();
    setIsAuthenticated(false);
  }, []);

  const updateHomepage = (homepagePartial: Partial<CMSData['homepage']>) => {
    // Merge one level into each section rather than replacing it. A partial
    // update such as { whyChooseUs: { heading } } previously discarded the rest
    // of that section — including the counter numbers and section images.
    setCmsData((prev) => {
      const mergedSections = Object.fromEntries(
        Object.entries(homepagePartial).map(([section, value]) => {
          const existing = (prev.homepage as Record<string, unknown>)[section];
          const isPlainObject =
            value && typeof value === 'object' && !Array.isArray(value) &&
            existing && typeof existing === 'object' && !Array.isArray(existing);

          return [section, isPlainObject ? { ...existing, ...value } : value];
        })
      );

      const updated = {
        ...prev,
        homepage: { ...prev.homepage, ...mergedSections },
      } as CMSData;

      persistCMSData(updated);
      return updated;
    });
  };

  const updateAboutPage = (aboutPagePartial: Partial<CMSData['aboutPage']>) => {
    saveCMSData({
      ...cmsData,
      aboutPage: {
        ...cmsData.aboutPage,
        ...aboutPagePartial,
      },
    });
  };

  const updateAboutCards = (cards: AboutCard[]) => {
    saveCMSData({ ...cmsData, aboutCards: cards });
  };

  const updateServicesPage = (servicesPagePartial: Partial<CMSData['servicesPage']>) => {
    saveCMSData({
      ...cmsData,
      servicesPage: {
        ...cmsData.servicesPage,
        ...servicesPagePartial,
      },
    });
  };

  const updateIndustriesPage = (industriesPagePartial: Partial<CMSData['industriesPage']>) => {
    saveCMSData({
      ...cmsData,
      industriesPage: {
        ...cmsData.industriesPage,
        ...industriesPagePartial,
      },
    });
  };

  const updateCaseStudiesPage = (caseStudiesPagePartial: Partial<CMSData['caseStudiesPage']>) => {
    saveCMSData({
      ...cmsData,
      caseStudiesPage: {
        ...cmsData.caseStudiesPage,
        ...caseStudiesPagePartial,
      },
    });
  };

  const updateResourcesPage = (resourcesPagePartial: Partial<CMSData['resourcesPage']>) => {
    saveCMSData({
      ...cmsData,
      resourcesPage: {
        ...cmsData.resourcesPage,
        ...resourcesPagePartial,
      },
    });
  };

  // Uses the functional form because callers update the contact page and the
  // homepage back to back; reading `cmsData` from the closure would make the
  // second call overwrite the first.
  const updateContactPage = (contactPagePartial: Partial<CMSData['contactPage']>) => {
    setCmsData((prev) => {
      const updated = {
        ...prev,
        contactPage: { ...prev.contactPage, ...contactPagePartial },
      };
      persistCMSData(updated);
      return updated;
    });
  };

  const updateSettings = (settingsPartial: Partial<CMSData['settings']>) => {
    const updated = {
      ...cmsData,
      settings: {
        ...cmsData.settings,
        ...settingsPartial,
      },
    };
    saveCMSData(updated);
  };

  const updateTrustedByCards = (cards: TrustedByCard[]) => {
    saveCMSData({ ...cmsData, trustedByCards: cards });
  };

  const updateServicesCards = (services: ServiceItem[]) => {
    saveCMSData({ ...cmsData, servicesCards: services });
  };

  const updateWhyChooseUsCards = (cards: WhyChooseUsCard[]) => {
    saveCMSData({ ...cmsData, whyChooseUsCards: cards });
  };

  const updateEngagementModelsCards = (models: EngagementModel[]) => {
    saveCMSData({ ...cmsData, engagementModelsCards: models });
  };

  const updateIndustriesCards = (industries: Industry[]) => {
    saveCMSData({ ...cmsData, industriesCards: industries });
  };

  const updateCaseStudiesCards = (studies: CaseStudy[]) => {
    saveCMSData({ ...cmsData, caseStudiesCards: studies });
  };

  const updateTestimonialsCards = (testimonials: Testimonial[]) => {
    saveCMSData({ ...cmsData, testimonialsCards: testimonials });
  };

  const updateBlogsCards = (blogs: ResourceBlog[]) => {
    saveCMSData({ ...cmsData, blogsCards: blogs });
  };

  const updateFaqs = (faqs: FAQItem[]) => {
    saveCMSData({ ...cmsData, faqs });
  };

  const addMediaItem = (media: MediaItem) => {
    // Don't store base64 data URLs in localStorage - they're too large
    // Only persist actual URLs (http/https), not temporary base64 previews
    if (media.url.startsWith('data:')) {
      console.log('Skipping localStorage save for base64 image (too large)');
      return;
    }
    
    saveCMSData({
      ...cmsData,
      mediaLibrary: [media, ...cmsData.mediaLibrary],
    });
  };

  const deleteMediaItem = (id: string) => {
    saveCMSData({
      ...cmsData,
      mediaLibrary: cmsData.mediaLibrary.filter((m) => m.id !== id),
    });
  };

  const resetCMS = () => {
    saveCMSData(DEFAULT_CMS_DATA);
  };

  return (
    <CMSContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        cmsData,
        updateHomepage,
        updateAboutPage,
        updateAboutCards,
        updateServicesPage,
        updateIndustriesPage,
        updateCaseStudiesPage,
        updateResourcesPage,
        updateContactPage,
        updateSettings,
        updateTrustedByCards,
        updateServicesCards,
        updateWhyChooseUsCards,
        updateEngagementModelsCards,
        updateIndustriesCards,
        updateCaseStudiesCards,
        updateTestimonialsCards,
        updateBlogsCards,
        updateFaqs,
        addMediaItem,
        deleteMediaItem,
        resetCMS,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
};