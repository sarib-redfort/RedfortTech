export type PageRoute = 
  | '/'
  | '/about'
  | '/services'
  | '/industries'
  | '/case-studies'
  | '/resources'
  | '/contact';

export interface ServiceItem {
  id: string;
  title: string;
  iconName: string;
  image: string;
  tags: string[];
  content: string;
  category?: 'AI & Data' | 'Cloud Architecture' | 'Enterprise Engineering' | 'Cybersecurity' | 'DevOps & SRE';
  shortDesc?: string;
  fullDesc?: string;
  features?: string[];
  outcomes?: string[];
  techStack?: string[];
  impactMetric?: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  client: string;
  industry: string;
  summary: string;
  challenge: string;
  solution: string;
  results: { label: string; value: string }[];
  image: string;
  techStack: string[];
  year: string;
  featured?: boolean;
  categories?: string[];
  tags?: string[];
}

export interface Industry {
  id: string;
  name: string;
  icon: string;
  tagline: string;
  description: string;
  challengesSolved: string[];
  keySolutions: string[];
  stats: { value: string; label: string };
  image: string;
  categories?: string[];
  tags?: string[];
}

export interface EngagementModel {
  id: string;
  title: string;
  badge: string;
  description: string;
  bestFor: string;
  deliverables: string[];
  pricingStructure: string;
  keyBenefit: string;
  idealTeamSize: string;
}

export interface ResourceBlogAuthor {
  name: string;
  role?: string;
  avatar?: string;
}

export interface ResourceBlog {
  id: string;
  title: string;
  category: 'Enterprise AI' | 'Cloud Migration' | 'Security & Compliance' | 'Engineering Leadership' | string;
  readTime: string;
  date: string;
  author: ResourceBlogAuthor | string;
  summary: string;
  content: string[] | string;
  image: string;
  tags: string[];
  slug?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  rating: number;
  impactMetric: string;
  badgeText?: string;
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface OfficeLocation {
  city: string;
  country: string;
  address: string;
  email: string;
  phone: string;
  timezone: string;
  isHeadquarters?: boolean;
}
