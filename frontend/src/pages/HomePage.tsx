import React from 'react';
import { Hero } from '../components/Hero';
import { CapabilityBand } from '../components/CapabilityBand';
import { RoleRoster } from '../components/RoleRoster';
import { TrustedBy } from '../components/TrustedBy';
import { AboutSection } from '../components/AboutSection';
import { ServicesSection } from '../components/ServicesSection';
import { WhyChooseUs } from '../components/WhyChooseUs';
import { EngagementModels } from '../components/EngagementModels';
import { IndustriesSection } from '../components/IndustriesSection';
import { CaseStudiesSection } from '../components/CaseStudiesSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { ResourcesSection } from '../components/ResourcesSection';
import { FAQSection } from '../components/FAQSection';
import { ContactSection } from '../components/ContactSection';
import { CtaBand } from '../components/CtaBand';
import { HomepageSkeleton } from '../components/HomepageSkeleton';
import { useHomepageData } from '../hooks/useHomepageData';

export const HomePage: React.FC = () => {
  const { isLoading } = useHomepageData();

  if (isLoading) {
    return <HomepageSkeleton />;
  }

  return (
    /* The page argues in one order: what we do, the scale of the bench, which
       roles you can hire, why us, how to engage, who we serve, then evidence
       and the ask. Dark surfaces mark the three turning points — the opening,
       the roster, and the close. */
    <div id="home-page-container" className="w-full">
      <Hero />
      <CapabilityBand />
      <ServicesSection />
      <RoleRoster />
      <WhyChooseUs />
      <EngagementModels />
      <IndustriesSection />
      <AboutSection />
      <TrustedBy />
      <CaseStudiesSection />
      <CtaBand />
      <TestimonialsSection />
      <ResourcesSection />
      <FAQSection />
      <ContactSection />
    </div>
  );
};
