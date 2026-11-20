/**
 * Page copy from redforttech.com (audited 19 Nov 2026), verbatim except where a
 * comment names the requirements-document defect being fixed.
 */
import { COMPANY } from './config';

// ── Home ───────────────────────────────────────────────────────────────────
export const HOME = {
  heroLines: ['Where Innovation', 'Springs for Passion'],
  heroSlides: [
    '2025/05/the-united-states-capitol-building-in-washington-d-2024-10-15-06-52-41-utc-min-min-scaled.jpg',
    '2025/05/us-flag-white-house-washington-dc-united-states-2025-03-27-04-50-58-utc-min-min-scaled.jpg',
    '2025/05/the-alabama-state-capitol-in-montgomery-al-man-w-2025-01-16-11-17-33-utc-min-scaled.jpg',
  ],
  // Defect 10: image and button of each card now go to the same place.
  cards: [
    {
      title: 'Staff Augmentation',
      text: 'Enhancing Gov-Private Workforce Efficiency with Redforttech Reliable Staff Augmentation.',
      // Source image was hotlinked from a competitor's server; replaced with RedFort's own.
      image: '2020/04/google-tech-workers-0108201-1.webp',
      href: '/enhancing-federal-workforce-efficiency-with-redforttech/',
      cta: 'Read More',
    },
    {
      title: 'Enterprise Solution Service',
      text: 'We are a leading technology company dedicated to providing cutting-edge solutions in cybersecurity, cloud services, and custom technology development.',
      image: '2026/04/Enterprise-service-solution-banner.png',
      href: COMPANY.usUrl,
      cta: 'Read More',
    },
    {
      title: 'Commercial E-Com Solutions',
      text: 'Providing scalable B2B solutions—enterprise tech consulting, system integration, and digital transformation—to improve business efficiency.',
      image: '2026/04/Ecommerce-B2B-863X431_1110x555.jpg',
      href: COMPANY.storeUrl,
      cta: 'Read More',
    },
    {
      title: 'Contacts & Ordering',
      text: 'Redfort Technology partners to deliver IT products and solutions nationwide.',
      image: '2025/09/infra-blog-2048x1452-1.jpeg',
      href: '/it-infra-office-supplies/',
      cta: `GSA MAS ${COMPANY.gsaMas}`,
    },
  ],
  whoWeAre:
    'RedFort Tech is a pioneer in IT consulting, Managed IT Services, Cloud Transformation, Security assurance, and Cybersecurity Risk Management. Situated in Falls Church, Virginia, USA, RedFort is at the forefront of innovation, addressing clients’ requirements in the evolving world of cloud and digital platforms.',
  whatWeDo:
    'RedFort Technologies LLC specializes in harnessing the power of Artificial Intelligence to elevate Customer Experience through cutting-edge solutions. Our expertise extends to Human-Centered Design implementation and strategic technology consulting, all aimed at modernizing and optimizing IT operations. At RedFort, we are guided by our Total Engagement Framework, integrating Agile methodologies and DevSecOps practices to deliver innovative, sustainable solutions tailored to each agency’s distinct mission.',
  capabilities: [
    {
      title: 'Technology Solutions',
      text: 'Transform your operations with blockchain technology solutions. Eliminate intermediaries in transactions, ensuring transparency and reliability.',
      icon: '2024/07/Security-2-Icon.png',
      href: '/integration-solutions/',
    },
    {
      title: 'Training Solutions',
      text: 'Stay ahead of the curve and keep your organization on the cutting edge of technology with our comprehensive training Solutions.',
      icon: '2024/07/Trainning-Icon.png',
      href: '/training-solutions/',
    },
    {
      title: 'Staffing Solutions',
      text: 'Access our extensive database of staffing resources curated by our experienced team of recruiters and Professional IT Experts to fulfill your IT needs.',
      icon: '2024/07/Staffing-2-1.png',
      href: '/staffing-solutions/',
    },
  ],
  approach: [
    {
      title: 'Total Engagement',
      text: 'Your strategic companion for mission success, TEF ensures unparalleled customer satisfaction through meticulous processes and tools.',
    },
    {
      title: 'DevSecOps Approach',
      text: 'Seamlessly integrating development, security, and operations, we deliver software rapidly and securely, empowering innovation.',
    },
    {
      title: 'Agile Methodology',
      text: 'Embracing flexibility and continual improvement, our Agile approach empowers your team to navigate uncertainties.',
    },
  ],
};

export interface Partner {
  name: string;
  logo: string;
}

/** Partner logos (6.3). Defect 11: shown as plain logos, not links to the current page. */
export const PARTNERS: Partner[] = [
  { name: 'Vertiv', logo: '2024/05/vertiv-300x300.jpg' },
  { name: 'SolarWinds', logo: '2024/05/solarwids-300x300.jpg' },
  { name: 'Veeam', logo: '2024/05/veean-300x300.jpg' },
  { name: 'Lenovo', logo: '2024/05/lenova-300x300.jpg' },
  { name: 'Juniper Networks', logo: '2024/05/juniper-300x300.jpg' },
  { name: 'immixGroup', logo: '2024/05/immixgroup-300x300.jpg' },
  { name: 'Belkin', logo: '2024/05/belkin-300x300.jpg' },
  { name: 'Carahsoft', logo: '2024/05/carahsoft-300x300.jpg' },
  { name: 'Dell', logo: '2024/05/dell-2.jpg' },
  { name: 'Extreme Networks', logo: '2024/05/extreme-300x300.jpg' },
  { name: 'HP', logo: '2024/05/HP_logo_630x630-2.png' },
];
export const QNAP: Partner = { name: 'QNAP', logo: '2019/07/qnap.png' };

// ── About ──────────────────────────────────────────────────────────────────
export const ABOUT = {
  heroTitle: 'Your Trusted Cybersecurity and Staffing Partner',
  heroSlides: [
    '2024/06/WhatsApp-Image-2024-06-27-at-01.53.03_e0d80bd3.jpg',
    '2024/06/WhatsApp-Image-2024-06-27-at-01.47.48_d678ee2e.jpg',
    '2024/06/WhatsApp-Image-2024-06-27-at-01.47.48_2b15cdea.jpg',
    '2024/06/WhatsApp-Image-2024-06-27-at-01.50.08_56ec409e.jpg',
  ],
  // The source states June 2015 in one heading and June 2018 in the body; 2018 per the requirements (AB-02).
  story: [
    'Founded in Virginia by Saqib Ali in June 2018, RedFort Tech emerged with a vision to protect the <strong>digital world and support federal agencies</strong> with exceptional staffing solutions. <strong>Recognizing the growing need for robust cybersecurity</strong> and skilled IT professionals in the federal sector, Saqib Ali set out to create a <strong>company</strong> dedicated to excellence and innovation.',
    'Starting with a small, dedicated team, <strong>RedFort Tech quickly built a reputation for providing top-tier talent</strong> and state-of-the-art cybersecurity solutions. Our early successes with federal agencies laid the foundation for our growth and established us as a reliable partner in the industry.',
  ],
  storyImage: '2024/07/WhatsApp-Image-2024-07-10-at-22.06.53_fc2520f8-1024x682.jpg',
  // Defect 14: the values were only inside an image; now real text.
  values: [
    { title: 'Integrity', text: 'We uphold the highest standards of integrity' },
    { title: 'Innovation', text: 'We embrace change and innovation' },
    { title: 'Sustainability', text: 'Working for a greener tomorrow' },
    { title: 'Excellence', text: 'We strive for excellence in our work' },
    { title: 'Client focus', text: 'Dedicated to satisfying our clients' },
  ],
  mission: [
    'From our inception, RedFort Tech has been committed to providing unparalleled cybersecurity services, comprehensive IT training, and staffing solutions to empower organizations and federal agencies.',
    'Our mission is to ensure a highly skilled, reliable, and adaptable workforce that meets the evolving demands of the modern digital landscape.',
  ],
  missionImage: '2024/06/WhatsApp-Image-2024-06-27-at-01.47.49_8e464c51-1024x679.jpg',
  vision:
    'At RedFort Tech, our vision is to empower federal agencies with exceptional staffing solutions, leveraging our comprehensive IT training services to ensure a highly-skilled, reliable, and adaptable workforce. We strive to be the trusted partner for federal agencies, <strong>providing top-tier talent</strong> that meets the evolving demands of the modern digital landscape. Our commitment to continuous improvement, innovation, and excellence drives us to deliver unparalleled value and foster a culture of security and reliability <strong>in every partnership.</strong>',
  visionImage: '2024/06/WhatsApp-Image-2024-06-27-at-01.47.48_1b600edb-1024x768.jpg',
  getInTouch:
    'For more information about our services or to discuss how we can support your organization, please reach out to us. We are here to help you secure your digital future.',
};

// ── Service pages (shared template, 4.3) ───────────────────────────────────
export type ServiceIcon =
  | 'shield'
  | 'audit'
  | 'monitor'
  | 'chart'
  | 'route'
  | 'layers'
  | 'users'
  | 'handshake'
  | 'userCheck'
  | 'wallet'
  | 'cloud'
  | 'database'
  | 'plug'
  | 'appWindow'
  | 'compass'
  | 'lifebuoy';

export interface ServicePage {
  slug: string;
  heroLines: [string, string];
  heroImage: string;
  introHeading: string;
  intro: string;
  sectionHeading: string;
  cards: { title: string; text: string; icon: ServiceIcon }[];
  image: string;
  imageAlt: string;
  /** Optional heading above the body copy. */
  bodyHeading?: string;
  /** Trusted HTML from this file only. */
  body: string;
  passionHeading: string;
  passion: string;
}

export const SERVICES: Record<string, ServicePage> = {
  'security-solutions': {
    slug: 'security-solutions',
    heroLines: ['Securing Federal Progress', 'With RedFort Tech’s Advanced Security Solutions.'],
    heroImage: '2024/10/standard-quality-control-concept-m_23-2150041839.jpg',
    introHeading: 'Partnering with RedFort Tech for Enhanced Protection',
    intro:
      'The landscape of cyber threats is continuously evolving, leaving organizations vulnerable to cyber breaches. As a leading security service provider, RedFort Tech acts as a trusted security partner bringing advanced expertise to build a more secure ecosystem. As a beginner, the whole process of acquiring security services can be overwhelming with a number of questions like: where do you start? How much should you spend? What plan is right for you? Well, these are the relevant concerns our security consultants aim to address and resolve.',
    sectionHeading: 'Cyber Security Solutions',
    cards: [
      {
        title: 'Cyber Security',
        icon: 'shield',
        text: 'Every organization, regardless of size and industry, is under the constant risk of cyber-attacks. Our cybersecurity services will allow you to mitigate the risk of cyber breaches by putting an indestructible shield in place to safeguard virtual assets from unwanted exposure.',
      },
      {
        title: 'Supplier Audit',
        icon: 'audit',
        text: 'Concerned about the security of your supply chain management, sourcing new suppliers now and then? Our supplier audit services will identify gaps in your policy or procedures while assuring that your existing supply chain is operating with the minimum risks possible.',
      },
      {
        title: 'IT System Audit',
        icon: 'monitor',
        text: 'As a growing organization, it can be challenging to perform regular IT System Audits. Fortunately, the team of specialists at RedFort Tech is here to perform regular IT audits to identify, mitigate, and eliminate potential risks to the information system.',
      },
    ],
    image: '2020/04/google-tech-workers-0108201-1.webp',
    imageAlt: 'RedFort Tech security engineers at work',
    body: '<p>In today’s digital landscape, cybersecurity incidents can have devastating consequences, impacting businesses of all sizes and tarnishing their reputation irreversibly. At RedFort Tech, we understand the gravity of these threats and the urgent need for robust security measures. That’s why we <strong>offer cutting-edge fifth-generation security services</strong>, meticulously designed to provide maximum protection while staying cost-effective.</p><p>Our approach is not one-size-fits-all. We recognize that each <strong>organization has unique security needs</strong>, which is why we provide a diverse range of security solutions tailored to your specific requirements. Whether you’re a small startup or a large enterprise, we have the expertise and resources to keep your organization one step ahead of <strong>cyber-attacks.</strong></p>',
    passionHeading: 'Our Passion for Protecting Your Digital World',
    passion:
      '<p>At RedFort Tech, our commitment goes beyond expertise; it’s fueled by passion. We believe that safeguarding your digital assets isn’t just a job—it’s a mission. With every solution we provide, every challenge we tackle, and every threat we thwart, our passion for cybersecurity shines through.</p><p>Our team is dedicated to protecting your organization from cyber threats with unparalleled enthusiasm and determination. We approach each project with zeal, leveraging our expertise and innovative technologies to deliver security solutions that exceed expectations.</p>',
  },
  'training-solutions': {
    slug: 'training-solutions',
    heroLines: ['Empowering Federal Transformation', 'with RedFort Tech’s Training Solutions'],
    heroImage: '2024/07/blocks-image-322.jpg',
    introHeading: 'Preparing Federal Agencies for Technological Transformation',
    intro:
      'As federal agencies strive to adopt cutting-edge technologies such as AI, Big Data, and Cloud computing, a significant shift in workforce skills is imperative. Research by the World Economic Forum indicates that 75% of organizations plan to embrace these new technologies within the next five years. Simultaneously, 44% of workers’ core skills will undergo substantial disruption.',
    sectionHeading: 'Technical Training Solutions',
    cards: [
      {
        title: 'Track Progress',
        icon: 'chart',
        text: 'Assess, fortify, index, and track in-house skills with RedFort Tech’s Skill Benchmarks — short diagnostic assessments that enable you to make informed, data-driven decisions.',
      },
      {
        title: 'End-to-End Solution',
        icon: 'layers',
        text: 'Transform skills across Technology, Leadership, and Risk with RedFort Tech’s comprehensive training programs. Our solutions offer a mix of delivery modes without the cost.',
      },
      {
        title: 'Skill Pathways',
        icon: 'route',
        text: 'Quickly identify gaps between the workforce you have and the workforce you need. Rapidly deploy skill pathways personalized for each learner with RedFort Tech, your trusted and experienced partner.',
      },
    ],
    image: '2025/08/pexels-jessbaileydesign-876467.jpg',
    imageAlt: 'Training workspace',
    bodyHeading: 'Empowering Federal Transformation',
    body: '<p>According to research by the World Economic Forum, 75% of organizations plan to adopt new technologies <strong>(AI, Big Data, Cloud, etc.)</strong> over the next five years, while 44% of workers’ core skills will experience disruption. As federal agencies invest to ensure their <strong>workforce remains ready</strong> for the future and poised for innovation, how can they ensure they have the talent to maximize those investments?</p><p>It requires a skills <strong>transformation across a combination</strong> of three crucial areas: Technology, Leadership, and Risk.</p><p>As a leading provider of advanced training solutions, RedFort Tech is proud to partner with the <strong>US Federal Government</strong> to identify and rapidly fill skill gaps. Our comprehensive services offer visibility to track progress across your agency, ensuring your workforce is equipped to <strong>meet the demands of tomorrow.</strong></p>',
    passionHeading: 'Empowering Agency Skills Transformation',
    passion:
      '<p>At RedFort Tech, our subject matter experts deliver authorized and industry-leading content through multiple delivery formats — classroom, virtual classroom, and on-demand.</p><p>We offer over 3,200 global courses designed to put employees on the path to valuable certifications across AWS, Cisco, CompTIA, Cybersecurity, Microsoft, and more.</p>',
  },
  'staffing-solutions': {
    slug: 'staffing-solutions',
    heroLines: ['Tailored IT Training', 'and Exceptional Staffing Solutions'],
    heroImage: '2020/04/107032274-1647540069295-gettyimages-1084167640-2018_10_13-n1_office_0312.webp',
    introHeading: 'Unlocking Your Competitive Edge with RedFort Tech',
    intro:
      'At RedFort Tech, our strength as a prospective partner lies in our unique IT Training Services, designed to help experienced IT professionals upgrade their skills. Our close-knit relationship with our trainees ensures that most personnel we provide to agencies are ex-students of our training programs. This existing bond allows us to select the best candidates for specific positions, ensuring high-quality staffing solutions that meet the precise needs of any agency.',
    sectionHeading: 'Streamlined Staffing Solutions with RedFort Tech',
    cards: [
      {
        title: 'Traditional Staffing',
        icon: 'users',
        text: 'Trust RedFort Tech to swiftly provide skilled professionals when temporary assistance is needed. Our IT experts are dedicated W2 employees, ensuring reliability. We invest in team development, confident they’ll tackle your short-term challenges.',
      },
      {
        title: 'Temp to Hire',
        icon: 'handshake',
        text: 'Reduce the risk of unsuccessful hires with RedFort Tech’s temp-to-hire staffing services. Leverage our vetted pool of IT talent with a cost-effective 90-working-day trial period. Both employer and candidate can assess compatibility before committing.',
      },
      {
        title: 'Direct Hire',
        icon: 'userCheck',
        text: 'Avoid disruptions due to understaffing or delays. RedFort Tech continuously recruits IT experts, maintaining a pre-qualified candidate pool. Partner with us to find the ideal long-term fit for your organization with our HR and IT teams working together.',
      },
      {
        title: 'Payrolling',
        icon: 'wallet',
        text: 'Discover your ideal candidate but lack the immediate budget? RedFort Tech offers payrolling services to bridge the gap. We hire your selected candidate and contract them back to you, providing efficient onboarding and offering employee benefits.',
      },
    ],
    image: '2024/06/shot-handsome-businessman-explaining-project-his-colleagues-coworking-place-1024x683.jpg',
    imageAlt: 'RedFort Tech staffing consultant briefing a team',
    // Source referred to "our podcast" with no link; reworded to point at a real next step.
    body: '<p>Internal hiring managers seeking to fill IT positions face an array of challenges in today’s dynamic landscape. With low unemployment rates and a soaring demand for <strong>IT professionals</strong> spurred by the shift to hybrid and remote work environments, traditional recruiting methods are <strong>proving less effective</strong>.</p><p>Discover <strong>innovative strategies</strong> to address these challenges by <a href="/contact/">talking to our staffing team</a>. Learn about the latest trends in IT staffing and explore new approaches to sourcing top talent. From <strong>identifying niche</strong> skill sets to adapting to <strong>evolving workplace</strong> preferences, stay ahead of the curve with insights from industry experts.</p>',
    passionHeading: 'Empower Your IT Endeavors with RedFort Tech',
    passion:
      '<p>At RedFort Tech, we’re equipped with a dedicated recruitment team specialized in IT staffing. Focused solely on the IT domain, we possess a deep understanding of the expertise essential for achieving your business goals.</p><p>Our commitment to flexibility sets us apart. We excel in meeting aggressive timelines, ensuring your staffing needs are promptly addressed. Moreover, our staffing team seamlessly collaborates with our project management office, enabling us to not only identify talent but also design and staff your projects as needed.</p>',
  },
  'integration-solutions': {
    slug: 'integration-solutions',
    heroLines: ['Integration Solutions for', 'Enhanced Visibility and Efficiency'],
    heroImage: '2024/08/blocks-image-05.jpg',
    introHeading: 'Embrace Success or Risk Decline',
    intro:
      'RedFort Tech offers a range of integration services to organizations willing to step further to market growth and success by associating with revolutionary technologies. RedFort can also recommend the best integration module that would most efficiently suit your business needs. We have decades of experience providing integration services, including Cloud Integration, Data Integration, Application Integration, and Software as a Service (SaaS) for hundreds of organizations. Thereby, you can rely on us to deliver prime services to your organization as well.',
    // Source heading read "Cyber Security Solutions" on this page; corrected to match the content.
    sectionHeading: 'Integration Services',
    cards: [
      {
        title: 'Cloud Integration',
        icon: 'cloud',
        text: 'Adopt cloud integration to break down data silos and improve connectivity and visibility while ultimately optimizing business processes. Our quality cloud service will connect your systems for seamless data sharing among all departments.',
      },
      {
        title: 'Data Integration',
        icon: 'database',
        text: 'Data is the new oil in the industry, and organizations are searching for ways to manage a growing stream of information emerging from both inside and outside of firewalls. Cut down your administration cost and drive your business to grow with data integration services.',
      },
      {
        title: 'Application Integration',
        icon: 'plug',
        text: 'Implement productive and cost-effective methodologies to increase the scalability, stability, and performance of the system as a whole with Application Integration services offered by RedFort Tech.',
      },
    ],
    image: '2026/04/Enterprise-IT-Solution-Areas.png',
    imageAlt: 'Enterprise IT solution areas: analytics, cybersecurity, application development, cloud and data center, business process management, workplace transformation',
    bodyHeading: 'Revolutionize with Integration Services',
    body: '<p>RedFort Tech offers a range of integration services to organizations willing to step further to market growth and success by associating with revolutionary technologies.</p><h3>Tailored Integration Solutions</h3><p>RedFort can also recommend the best integration module that would most efficiently suit your business needs.</p><h3>Decades of Integration Expertise</h3><p>We have decades of experience providing integration services, including Cloud Integration, Data Integration, Application Integration, and Software as a Service (SaaS) for hundreds of organizations.</p>',
    passionHeading: 'Driving Innovation with a Passion for AI',
    // Defect 1: competitor name "TechSur Solutions" replaced.
    passion:
      '<p>At RedFort Tech, our AI enthusiasm fuels every project. We’re not just technologists; we’re innovators with a fervent commitment to harnessing AI’s potential to transform federal agencies. Our passion drives us to deliver solutions that not only meet but exceed your strategic goals, ensuring your agency can focus on business solutions, not the tech stack.</p><p>Discover the transformative power of AI with RedFort Tech as your guide. Together, let’s unlock new possibilities and pioneer a future where data-driven decision-making and automation elevate the public sector’s capabilities.</p>',
  },
  'management-solutions': {
    slug: 'management-solutions',
    heroLines: ['Streamlined Solutions', 'for Effective Management'],
    heroImage: '2024/04/blocks-image-63.jpg',
    introHeading: 'Fortify Your Cyber Defenses',
    intro:
      'In today’s rapidly evolving digital landscape, organizations face an ever-growing array of cyber threats, leaving them vulnerable to potentially devastating breaches. RedFort Tech, a leading security service provider, stands as a trusted ally in this ongoing battle, offering advanced expertise to fortify your digital ecosystem against malicious actors.',
    // Source heading read "Cyber Security Solutions" on this page; corrected to match the content.
    sectionHeading: 'Management Services',
    cards: [
      {
        title: 'Application Management',
        icon: 'appWindow',
        text: 'Identify opportunities to enhance customer experience, add new features, and reduce costs with the team of certified professionals who have decades of experience in the field.',
      },
      {
        title: 'IT Consulting',
        icon: 'compass',
        text: 'Create a clear and strategic IT roadmap and drive forward by prioritizing your business goals. The experts will work closely with your team to understand short and long-term goals as part of effective IT planning.',
      },
      {
        title: 'Disaster Recovery',
        icon: 'lifebuoy',
        text: 'Minimize the impact of a sudden cyber blow and recover critical IT assets and systems after an attack with a disaster recovery strategy and service. It is time to fight back with the best professionals on your team.',
      },
    ],
    image: '2020/04/107032274-1647540069295-gettyimages-1084167640-2018_10_13-n1_office_0312.webp',
    imageAlt: 'RedFort Tech management consultants in the office',
    body: '<p><strong>Navigating Corporate Challenges with Innovation:</strong> In the demanding corporate environment, it can be challenging to focus on innovation while dealing with clients’ demands and tighter budgets.</p><p><strong>Expert Solutions for Essential Tasks:</strong> Having a team of experts at your side makes it easier to perform primary tasks like application management, IT consulting, IT assessment, risk assessment, and disaster recovery.</p><p><strong>Secure and Profitable Partnership:</strong> The partnership with RedFort Tech will ensure that you have a secure and profitable business strategy to build a bright future ahead.</p>',
    passionHeading: 'Driving Innovation with a Passion for AI',
    // Defect 1: competitor name "TechSur Solutions" replaced.
    passion:
      '<p>At RedFort Tech, our AI enthusiasm fuels every project. We’re not just technologists; we’re innovators with a fervent commitment to harnessing AI’s potential to transform federal agencies. Our passion drives us to deliver solutions that not only meet but exceed your strategic goals, ensuring your agency can focus on business solutions, not the tech stack.</p><p>Discover the transformative power of AI with RedFort Tech as your guide. Together, let’s unlock new possibilities and pioneer a future where data-driven decision-making and automation elevate the public sector’s capabilities.</p>',
  },
};

// ── IT Infra & Office Supplies ─────────────────────────────────────────────
export const IT_INFRA = {
  heroLines: ['Optimizing Your', 'IT Infrastructure for Success'],
  intro:
    'Our comprehensive IT infrastructure solutions are designed to meet the unique needs of your organization, ensuring seamless operations and a competitive edge.',
  waitingHeading: 'What Are You Waiting For?',
  waiting:
    'Now you can streamline your efficiency and elevate productivity with our tailored solutions. Explore our broad range of IT infrastructure solutions especially tailored to enhance and optimize your business operations, paired with a curated selection of office supplies that meet your daily workspace needs and requirements.',
  gsaHeading: 'GSA Establishes Long-Term Government-Wide Contracts',
  // Defect 9: the dangling "Here are some key components and benefits." sentence is removed.
  gsa: 'Contracts with commercial firms to provide access to millions of commercial products and services at volume discount pricing involve negotiated agreements between a buying organization and various suppliers. These contracts typically aim to secure favorable pricing, terms, and conditions for goods and services by leveraging the purchasing power of the organization.',
  // Source teasers ended mid-sentence with "…"; completed as full sentences.
  services: [
    {
      title: 'Infrastructure',
      text: 'We are an IT infrastructure services provider that plans, designs and resells the products that best fit your organization.',
    },
    {
      title: 'Consultancy',
      text: 'We provide technical consultancy for projects ranging from small businesses to state-of-the-art plans.',
    },
    {
      title: 'Solution Provider',
      text: 'We are an ICT Service Provider and a Value-Added Reseller, and our experienced staff support you comprehensively.',
    },
    {
      title: 'Analysts & Experts',
      text: 'Smart Source Technical Staffing Solutions (Security Engineers / Consultants) with access to a diverse pool of skilled professionals.',
    },
  ],
};

// ── Contact ────────────────────────────────────────────────────────────────
export const CONTACT = {
  heroLines: ['It Would Be', 'Great to Meet.'],
  intro:
    'We’re on a mission to start a conversation with your customers in this fast connected world. Let’s discover, build and grow your digital business.',
  outro:
    'Ready to take the next step in your digital transformation journey? Reach out to RedFort Tech today. Our team of experts is here to assist you every step of the way.',
  mapSrc:
    'https://maps.google.com/maps?q=2251%20Pimmit%20Dr%2C%20Unit%20229%2C%20Falls%20Church%2C%20VA%2022043&t=m&z=16&output=embed&iwloc=near',
};
