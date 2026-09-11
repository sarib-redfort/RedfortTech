import React from 'react';
import { ContactSection } from '../components/ContactSection';
import { FAQSection } from '../components/FAQSection';

export const ContactPage: React.FC = () => (
  <div id="contact-page">
    <ContactSection headingLevel="h1" />
    <FAQSection section="contact" />
  </div>
);
