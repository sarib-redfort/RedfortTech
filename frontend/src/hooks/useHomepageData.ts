import { useEffect, useState } from 'react';
import apiClient from '../utils/axios';
import { useCMS } from '../context/CMSContext';

export interface HomepageApiResponse {
  heroHeading?: string;
  heroDescription?: string;
  heroImage?: string;
  trustedHeading?: string;
  trustedDescription?: string;
  aboutHeading?: string;
  aboutDescription?: string;
  aboutImage?: string;
  servicesHeading?: string;
  servicesDescription?: string;
  whyChooseHeading?: string;
  whyChooseDescription?: string;
  globalClients?: string;
  activeCountries?: string;
  engineersCount?: string;
  uptimeSla?: string;
  engagementHeading?: string;
  engagementDescription?: string;
  industriesHeading?: string;
  industriesDescription?: string;
  caseStudiesHeading?: string;
  caseStudiesDescription?: string;
  testimonialsHeading?: string;
  testimonialsDescription?: string;
  blogsHeading?: string;
  blogsDescription?: string;
  faqHeading?: string;
  faqDescription?: string;
  contactHeading?: string;
  contactDescription?: string;
}

interface UseHomepageDataResult {
  isLoading: boolean;
  hasError: boolean;
  refetch: () => Promise<void>;
}

export const useHomepageData = (): UseHomepageDataResult => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const { updateHomepage, updateContactPage } = useCMS();

  const fetchHomepageData = async () => {
    setIsLoading(true);
    setHasError(false);

    try {
      const response = await apiClient.get<HomepageApiResponse>('/public/homepage');
      const data = response.data;

      if (!data || Object.keys(data).length === 0) {
        throw new Error('Empty response from homepage API');
      }

      // Build the homepage partial update object
      const homepagePartial: Record<string, unknown> = {};

      if (data.heroHeading || data.heroDescription || data.heroImage) {
        homepagePartial.hero = {
          ...(data.heroHeading && { heading: data.heroHeading }),
          ...(data.heroDescription && { description: data.heroDescription }),
          ...(data.heroImage && { heroImage: data.heroImage }),
        };
      }

      if (data.trustedHeading || data.trustedDescription) {
        homepagePartial.trustedBy = {
          ...(data.trustedHeading && { heading: data.trustedHeading }),
          ...(data.trustedDescription && { description: data.trustedDescription }),
        };
      }

      if (data.aboutHeading || data.aboutDescription || data.aboutImage) {
        homepagePartial.about = {
          ...(data.aboutHeading && { heading: data.aboutHeading }),
          ...(data.aboutDescription && { description: data.aboutDescription }),
          ...(data.aboutImage && { image: data.aboutImage }),
        };
      }

      if (data.servicesHeading || data.servicesDescription) {
        homepagePartial.services = {
          ...(data.servicesHeading && { heading: data.servicesHeading }),
          ...(data.servicesDescription && { description: data.servicesDescription }),
        };
      }

      if (data.whyChooseHeading || data.whyChooseDescription || data.globalClients || data.activeCountries || data.engineersCount || data.uptimeSla) {
        homepagePartial.whyChooseUs = {
          ...(data.whyChooseHeading && { heading: data.whyChooseHeading }),
          ...(data.whyChooseDescription && { description: data.whyChooseDescription }),
          ...((data.globalClients || data.activeCountries || data.engineersCount || data.uptimeSla) && {
            counterNumbers: {
              ...(data.globalClients && { globalClients: data.globalClients }),
              ...(data.activeCountries && { countriesActive: data.activeCountries }),
              ...(data.engineersCount && { engineersCount: data.engineersCount }),
              ...(data.uptimeSla && { uptimeSLA: data.uptimeSla }),
            },
          }),
        };
      }

      if (data.engagementHeading || data.engagementDescription) {
        homepagePartial.engagementModels = {
          ...(data.engagementHeading && { heading: data.engagementHeading }),
          ...(data.engagementDescription && { description: data.engagementDescription }),
        };
      }

      if (data.industriesHeading || data.industriesDescription) {
        homepagePartial.industries = {
          ...(data.industriesHeading && { heading: data.industriesHeading }),
          ...(data.industriesDescription && { description: data.industriesDescription }),
        };
      }

      if (data.caseStudiesHeading || data.caseStudiesDescription) {
        homepagePartial.caseStudies = {
          ...(data.caseStudiesHeading && { heading: data.caseStudiesHeading }),
          ...(data.caseStudiesDescription && { description: data.caseStudiesDescription }),
        };
      }

      if (data.testimonialsHeading || data.testimonialsDescription) {
        homepagePartial.testimonials = {
          ...(data.testimonialsHeading && { heading: data.testimonialsHeading }),
          ...(data.testimonialsDescription && { description: data.testimonialsDescription }),
        };
      }

      if (data.blogsHeading || data.blogsDescription) {
        homepagePartial.blogs = {
          ...(data.blogsHeading && { heading: data.blogsHeading }),
          ...(data.blogsDescription && { description: data.blogsDescription }),
        };
      }

      if (data.faqHeading || data.faqDescription) {
        homepagePartial.faq = {
          ...(data.faqHeading && { heading: data.faqHeading }),
          ...(data.faqDescription && { description: data.faqDescription }),
        };
      }

      if (data.contactHeading || data.contactDescription) {
        homepagePartial.contact = {
          ...(data.contactHeading && { heading: data.contactHeading }),
          ...(data.contactDescription && { description: data.contactDescription }),
        };

        // Also update contactPage since ContactSection reads from there
        updateContactPage({
          ...(data.contactHeading && { heading: data.contactHeading }),
          ...(data.contactDescription && { description: data.contactDescription }),
        });
      }

      // Update the CMS context with all homepage data at once
      updateHomepage(homepagePartial as Parameters<typeof updateHomepage>[0]);
    } catch (error) {
      console.error('Failed to fetch homepage data:', error);
      setHasError(true);
      // Keep existing default data in CMS context (no action needed)
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHomepageData();
  }, []);

  return { isLoading, hasError, refetch: fetchHomepageData };
};