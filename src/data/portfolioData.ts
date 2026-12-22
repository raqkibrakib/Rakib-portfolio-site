export type SectionId = 'home' | 'about' | 'service' | 'skills' | 'portfolio' | 'contact';

export type PortfolioCategory = 'All' | 'Business' | 'WooCommerce' | 'Restaurant' | 'Real Estate' | 'Landing Page';

export type GigTierKey = 'basic' | 'standard' | 'premium';

export type EstimatorSiteType = 'landing' | 'business' | 'woocommerce' | 'restaurant';

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverableHint: string;
  relatedGigId: string;
}

export interface SkillCard {
  id: string;
  kicker: string;
  title: string;
  items: string[];
  performance: number;
  initialVisibleCount: number;
}

export type CodingTechCategory = 'Frontend' | 'Backend & DB' | 'CMS & Tooling';

export interface CodingTechItem {
  id: string;
  name: string;
  category: CodingTechCategory;
  level: number;
}

export interface WorkPillar {
  id: string;
  title: string;
  description: string;
  highlight: string;
}

export interface EducationCard {
  id: string;
  kicker: string;
  title: string;
  period: string;
  details: string[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All'>;
  client: string;
  year: string;
  loadSpeed: string;
  imageUrl: string | null;
  summary: string;
  stack: string[];
  outcomes: string[];
  beforeAfter: {
    metricLabel: string;
    beforeValue: string;
    afterValue: string;
  };
  liveUrl: string;
}

export interface ProcessStep {
  id: 'discovery' | 'staging' | 'optimization' | 'launch';
  number: string;
  title: string;
  timing: string;
  summary: string;
  deliverables: string[];
  clientEffort: string;
  milestonePromise: string;
}

export interface ClientGuarantee {
  id: string;
  title: string;
  detail: string;
}

export interface BriefStarterTemplate {
  id: string;
  label: string;
  service: string;
  budgetEn: string;
  budgetBn: string;
  messageEn: string;
  messageBn: string;
}

export interface GigTier {
  label: string;
  headline: string;
  price: number;
  summary: string;
  deliveryDays: number;
  revisions: string;
  included: string[];
}

export interface FiverrGig {
  id: string;
  title: string;
  badgeTag: string;
  bannerSubtitle: string;
  bannerAccent: 'emerald' | 'indigo' | 'amber' | 'rose';
  previewImageUrl: string;
  fiverrUrl: string;
  tiers: Record<GigTierKey, GigTier>;
}

export interface AchievementStat {
  label: string;
  value: string;
  context: string;
}

export interface ClientReview {
  id: string;
  clientName: string;
  role: string;
  country: string;
  rating: number;
  projectType: string;
  quote: string;
}

export interface EstimatorSiteOption {
  id: EstimatorSiteType;
  label: string;
  serviceTitle: string;
  basePrice: number;
  includedPages: number;
  pricePerExtraPage: number;
  baseDays: number;
  summary: string;
}

export interface EstimatorAddon {
  id: string;
  label: string;
  description: string;
  price: number;
  extraDays: number;
}

export interface SpeedMetricItem {
  label: string;
  beforeValue: string;
  afterValue: string;
  beforeScore: number;
  afterScore: number;
  note: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const HERO_PORTRAIT_URL = '/src/assets/images/hero_rakib_portrait_1797145180165.jpg';
export const ABOUT_PORTRAIT_URL = '/assets/aistudio/DSC_0446_8af702bb.JPG';
export const CV_PDF_URL = '/assets/aistudio/cv_final_51cd1dc8.pdf';

export const FIVERR_PROFILE_URL = 'https://www.fiverr.com/s/WeovgYd';
export const BEHANCE_PROFILE_URL = 'https://www.behance.net/mdrony202';
export const FACEBOOK_PROFILE_URL = 'https://www.facebook.com/mdrakib.roni.1';
export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/mdrakib2591/?hl=en';

export const CONTACT_INFO = {
  fullName: 'Rakib Hossain',
  brandName: 'RHportfolio',
  email: 'raqkibrony@gmail.com',
  phoneDisplay: '+880 1611-165083',
  phoneHref: 'tel:+8801611165083',
  whatsappUrl: 'https://wa.me/8801611165083',
  address: 'Kuril, Dhaka-1229, Bangladesh',
  socials: [
    { label: 'Behance', href: BEHANCE_PROFILE_URL },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Facebook', href: FACEBOOK_PROFILE_URL },
    { label: 'Instagram', href: INSTAGRAM_PROFILE_URL },
    { label: 'Twitter', href: 'https://twitter.com/' },
    { label: 'Pinterest', href: 'https://www.pinterest.com/' },
  ],
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT ME' },
  { id: 'service', label: 'SERVICE' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'portfolio', label: 'PORTFOLIO' },
  { id: 'contact', label: 'CONTACT' },
];

export const HERO_ROLES = [
  'Website Designer',
  'WordPress Developer',
  'Custom Code Developer',
  'Elementor Expert',
  'WooCommerce Builder',
];

export const FIVERR_INTRO_PLATFORMS = [
  'Fiverr',
  'WordPress',
  'Elementor Pro',
  'WooCommerce',
];

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'custom-wp',
    title: 'Custom WordPress Website Design',
    description:
      'Bespoke, brand-aligned WordPress websites built from scratch or converted cleanly from Figma, XD, and PSD designs.',
    deliverableHint: 'Pixel-accurate responsive layouts',
    relatedGigId: 'gig-responsive-wp',
  },
  {
    id: 'elementor-design',
    title: 'Elementor Website Design',
    description:
      'Modular, easy-to-edit Elementor Pro templates with custom headers, dynamic content, and smooth micro-interactions.',
    deliverableHint: 'Zero-code client editing',
    relatedGigId: 'gig-responsive-wp',
  },
  {
    id: 'business-dev',
    title: 'Business Website Development',
    description:
      'Trust-building corporate and agency websites engineered for lead capture, clear service hierarchy, and local SEO.',
    deliverableHint: 'Lead forms & CRM ready',
    relatedGigId: 'gig-responsive-wp',
  },
  {
    id: 'woocommerce',
    title: 'WooCommerce E-commerce Websites',
    description:
      'Complete online stores with product variations, Stripe/PayPal payment gateways, multi-vendor support, and fast checkout.',
    deliverableHint: 'Conversion-focused storefront',
    relatedGigId: 'gig-ecommerce',
  },
  {
    id: 'landing-page',
    title: 'Landing Page Design',
    description:
      'High-converting single-page sales funnels, SaaS launches, and promotional pages designed to maximize ad ROI.',
    deliverableHint: 'Fast 3-day turnaround',
    relatedGigId: 'gig-landing-page',
  },
  {
    id: 'redesign',
    title: 'Responsive Website Redesign',
    description:
      'Modernize outdated WordPress sites into crisp mobile-first experiences without losing search rankings or content.',
    deliverableHint: 'Desktop, tablet & mobile QA',
    relatedGigId: 'gig-responsive-wp',
  },
  {
    id: 'speed-opt',
    title: 'WordPress Speed Optimization',
    description:
      'Core Web Vitals tuning, image compression, caching, and database cleanup to achieve 90+ PageSpeed scores.',
    deliverableHint: 'Sub-2s load performance',
    relatedGigId: 'gig-responsive-wp',
  },
  {
    id: 'maintenance',
    title: 'Website Maintenance',
    description:
      'Scheduled backups, plugin and core updates, malware hardening, uptime monitoring, and ongoing Elementor support.',
    deliverableHint: 'Security & peace of mind',
    relatedGigId: 'gig-restaurant',
  },
  {
    id: 'custom-code-web',
    title: 'Custom Coded Website Development',
    description:
      'Fast, tailored websites and full-stack web apps built from scratch with HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Firebase & MongoDB.',
    deliverableHint: 'Clean GitHub source code',
    relatedGigId: 'gig-custom-coding',
  },
];

export const WORK_PILLARS: WorkPillar[] = [
  {
    id: 'wp-mastery',
    title: 'WordPress Mastery',
    description:
      'Seamless installation, hosting setup, domain migration, custom theme development, plugin configuration, speed optimization, and robust security hardening.',
    highlight: 'End-to-end CMS engineering',
  },
  {
    id: 'ecommerce-powerhouse',
    title: 'E-commerce Powerhouse',
    description:
      'High-converting WooCommerce stores with seamless Stripe & PayPal payments, product variations, subscriptions, and online booking systems.',
    highlight: 'WooCommerce & checkout ready',
  },
  {
    id: 'elementor-pro',
    title: 'Elementor Pro',
    description:
      'Clean, drag-and-drop responsive design systems that empower clients to update copy, imagery, and new landing pages without writing code.',
    highlight: 'Client-friendly editing',
  },
  {
    id: 'seo-optimization',
    title: 'SEO Optimization',
    description:
      'Technical structure, semantic hierarchy, and Yoast SEO / RankMath setup designed to boost search visibility and organic traffic.',
    highlight: 'Search-ready architecture',
  },
  {
    id: 'multi-platform',
    title: 'Multi-Platform Expert',
    description:
      'Beyond WordPress, experienced with Mailchimp email automation, Canva visual brand assets, and smooth cross-platform workflows.',
    highlight: 'Canva & Mailchimp workflows',
  },
];

export const EXPERIENCE_CARDS: SkillCard[] = [
  {
    id: 'skills-professional',
    kicker: 'My Skills Professional',
    title: 'WordPress Designer & Elementor Expert',
    performance: 96,
    initialVisibleCount: 10,
    items: [
      'WordPress Migration & Cloning',
      'Professional On-Page SEO Expert (Yoast & RankMath)',
      'Elementor Pro Custom Widgets & Layouts',
      'WordPress Theme Development & Customization',
      'WooCommerce Multi-Vendor Store Setup',
      'Stripe, PayPal & Local Payment Integration',
      'WPForms, Contact Form 7, MetForm & Gravity Forms',
      'Plugin Customization & Conflict Resolution',
      'WoodMart & Astra Multipurpose Theme Expert',
      'Responsive Business & Corporate Websites',
      'Restaurant Websites with Online Ordering',
      'Real Estate Listings & Map Directories',
      'Modern High-Converting Landing Pages',
      'Mailchimp & Email Autoresponder Integration',
      'HTML5, CSS3, JavaScript & Bootstrap',
    ],
  },
  {
    id: 'wp-work-includes',
    kicker: 'My WordPress work includes;',
    title: 'End-to-End Delivery & CMS Workflow',
    performance: 94,
    initialVisibleCount: 7,
    items: [
      'WordPress Installation and Hosting Setup',
      'Multi-language Website Integration (WPML / Polylang)',
      'Seamless Website Transfer to WordPress',
      'E-Commerce Storefront with Cart & Checkout',
      'Website Speed Optimization (GTmetrix & PageSpeed)',
      'Subscription & Membership Website Setup',
      'Convert Figma, PSD, or HTML to WordPress',
      'Elementor Pro Dynamic Templates & Popups',
      'Mobile-First Responsive Breakpoint Tuning',
      'Custom Blog, News & Portfolio Architecture',
    ],
  },
  {
    id: 'wp-technical-stack',
    kicker: 'Technical & Optimization Stack;',
    title: 'Performance, Security & Growth',
    performance: 95,
    initialVisibleCount: 9,
    items: [
      'WordPress Speed Optimization & Caching',
      'Theme Customization & Child Theme Safety',
      'WooCommerce Setup & Shipping Rules',
      'Slider Revolution & Smart Slider Animations',
      'Yoast SEO & RankMath Schema Setup',
      'Domain Migration Between Hosting Providers',
      'One-Page Company & Agency Websites',
      'Webshop Inventory & Catalog Updates',
      'Booking, Calendar & Payment Functionality',
      'Site Security Hardening & SSL Configuration',
    ],
  },
  {
    id: 'coding-tech-stack',
    kicker: 'Coding Website Technologies;',
    title: 'Frontend, Full-Stack & Custom Code Architecture',
    performance: 93,
    initialVisibleCount: 8,
    items: [
      'HTML5 Semantic Accessibility & WAI-ARIA Standards',
      'CSS3, Flexbox, Grid & Responsive Tailwind CSS',
      'JavaScript (ES6+) & Interactive DOM Engineering',
      'TypeScript Strict Typing & Scalable Architecture',
      'React.js Component Systems & Custom Hooks',
      'Next.js App Router, SSR & SEO Metadata',
      'PHP WordPress Hooks, Child Themes & Shortcodes',
      'Node.js & Express REST API Endpoints',
      'Firebase Firestore, Auth & Security Rules',
      'MySQL / Relational Schema & JSON Data Modeling',
      'Custom Elementor Widgets & Headless WordPress REST',
      'Git, GitHub Version Control & CI/CD Deployment',
    ],
  },
];

export const CODING_TECH_STACK: CodingTechItem[] = [
  { id: 'tech-html5', name: 'HTML5', category: 'Frontend', level: 98 },
  { id: 'tech-css3', name: 'CSS3 / SASS', category: 'Frontend', level: 96 },
  { id: 'tech-tailwind', name: 'Tailwind CSS', category: 'Frontend', level: 95 },
  { id: 'tech-js', name: 'JavaScript (ES6+)', category: 'Frontend', level: 92 },
  { id: 'tech-ts', name: 'TypeScript', category: 'Frontend', level: 90 },
  { id: 'tech-react', name: 'React.js', category: 'Frontend', level: 92 },
  { id: 'tech-nextjs', name: 'Next.js App Router', category: 'Frontend', level: 89 },
  { id: 'tech-bootstrap', name: 'Bootstrap / Responsive UI', category: 'Frontend', level: 94 },
  { id: 'tech-php', name: 'PHP (WordPress)', category: 'Backend & DB', level: 90 },
  { id: 'tech-node', name: 'Node.js', category: 'Backend & DB', level: 88 },
  { id: 'tech-express', name: 'Express.js', category: 'Backend & DB', level: 87 },
  { id: 'tech-mongodb', name: 'MongoDB & Mongoose', category: 'Backend & DB', level: 88 },
  { id: 'tech-firebase', name: 'Firebase & Firestore', category: 'Backend & DB', level: 91 },
  { id: 'tech-rest', name: 'REST API & JSON', category: 'Backend & DB', level: 93 },
  { id: 'tech-mysql', name: 'MySQL / SQL', category: 'Backend & DB', level: 86 },
  { id: 'tech-wp', name: 'WordPress Core', category: 'CMS & Tooling', level: 98 },
  { id: 'tech-elementor', name: 'Elementor Pro', category: 'CMS & Tooling', level: 99 },
  { id: 'tech-woo', name: 'WooCommerce API', category: 'CMS & Tooling', level: 95 },
  { id: 'tech-figma', name: 'Figma to Code / WP', category: 'CMS & Tooling', level: 95 },
  { id: 'tech-git', name: 'Git & GitHub', category: 'CMS & Tooling', level: 92 },
];

export const EDUCATION_CARDS: EducationCard[] = [
  {
    id: 'ssc',
    kicker: 'S.S.C.',
    title: 'Secondary School Certificate (S.S.C)',
    period: '2016–2017 (Exam: 2018)',
    details: [
      'Board of Intermediate and Secondary Education, Dhaka, Bangladesh',
      'Serial No: DBSC 8267811 · DBCSC 18340783',
      'Registration No: 1510616756/2016-2017',
      'Exam Year: 2018',
    ],
  },
  {
    id: 'hsc',
    kicker: 'H.S.C.',
    title: 'Higher Secondary Certificate (H.S.C)',
    period: '2018–2019 (Passing: 2020)',
    details: [
      'Institution: Kurmitola High School & College',
      'Group: Business Studies · Board: Dhaka',
      'Roll No: 723492 · Reg. No: 1510616756/2018-2019',
      'Passing Year: 2020',
    ],
  },
];

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All',
  'Business',
  'WooCommerce',
  'Restaurant',
  'Real Estate',
  'Landing Page',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'proj-clientvault-app',
    title: 'ClientVault — Secure Client Portal & File Workspace',
    category: 'Landing Page',
    client: "RAKIB's Studio (ClientVault SaaS)",
    year: '2026',
    loadSpeed: '99 PageSpeed · 0.8s LCP',
    imageUrl: '/assets/aistudio/image_26205fa8.png',
    summary:
      'Designed and built ClientVault, an encrypted underwater-glass client file management and agency delivery workspace featuring front-page drag-and-drop uploads (up to 25 MB), password-protected expiring links, instant file previews, 3-tier SaaS pricing, and EN/বাংলা bilingual mode.',
    stack: ['React.js', 'TypeScript', 'Tailwind CSS', 'AES-256 Vault', 'EN / বাংলা Bilingual'],
    outcomes: [
      '12K+ active users, 350+ client projects & 25K+ encrypted deliverables shared securely',
      'Front-page instant upload with password-gated client portals and expiry controls',
      'Calm ocean glassmorphism UI with 99.98% uptime SLA and interactive portal preview',
    ],
    beforeAfter: {
      metricLabel: 'Client Handoff & File Security',
      beforeValue: 'Cluttered Drive Links',
      afterValue: 'AES-256 Branded Vault',
    },
    liveUrl: 'https://client-vault-lestest-1.vercel.app/',
  },
  {
    id: 'proj-bazarbd-tracker',
    title: 'BazarBD — Daily Market Price Tracker & AI Assistant',
    category: 'Business',
    client: 'BazarBD (Bangladesh · DAM & TCB Live)',
    year: '2026',
    loadSpeed: '99 PageSpeed · 0.9s LCP',
    imageUrl: '/src/assets/images/portfolio_bazarbd_app_1797410999866.jpg',
    summary:
      'Designed and engineered a real-time daily grocery & essentials market price platform across 8 major Bangladeshi markets backed by DAM & TCB verified data—featuring 51+ essentials, price-history charts, market comparison tools, AI price assistant, bilingual EN/বাংলা interface, smart shopping basket calculator, and Admin panel.',
    stack: ['React.js', 'TypeScript', 'Tailwind CSS', 'Gemini AI Assistant', 'EN / বাংলা Bilingual'],
    outcomes: [
      '51+ essential groceries tracked live across 8 major markets with DAM & TCB verification',
      'Interactive price-history charts, market price comparison & top price-drop alerts',
      'Smart Shopping Basket (বাজারের থলে) calculator + AI Price Assistant & Admin editor',
    ],
    beforeAfter: {
      metricLabel: 'Daily Market Price Discovery & Comparison',
      beforeValue: 'Unverified Word-of-Mouth',
      afterValue: 'Live DAM/TCB · 0.9s LCP',
    },
    liveUrl: 'https://bdbazar-three.vercel.app/',
  },
  {
    id: 'proj-foodron-bd',
    title: 'Foodron BD — Multi-Vendor Food Delivery Marketplace',
    category: 'Restaurant',
    client: 'Foodron BD (Dhaka, Bangladesh)',
    year: '2026',
    loadSpeed: '98 PageSpeed · 1.0s LCP',
    imageUrl: '/src/assets/images/portfolio_foodron_bd_1797410779819.jpg',
    summary:
      'Built a full-stack multi-vendor food delivery marketplace serving Dhaka (Gulshan, Banani, Bashundhara R/A) featuring live restaurant & GPS map discovery, daily promo vouchers, sticky multi-item cart, bKash/Nagad/SSLCommerz payments, live rider ETA tracking, plus Restaurant Partner, Rider & Super Admin portals.',
    stack: ['React.js', 'TypeScript', 'Tailwind CSS', 'Live Map & GPS', 'bKash · Nagad · COD'],
    outcomes: [
      '15+ verified Dhaka restaurant branches with real-time open/closed filtering & deals',
      'Live GPS rider ETA tracking, promo voucher engine (50% off), and one-tap menu cart',
      'Dedicated Customer, Restaurant Partner, Rider Job & Super Admin dashboards',
    ],
    beforeAfter: {
      metricLabel: 'Discovery Speed & Multi-Vendor Ordering',
      beforeValue: 'Static PDF Menu',
      afterValue: '98 Score · Live Map & GPS',
    },
    liveUrl: 'https://foodron.vercel.app/',
  },
  {
    id: 'proj-vertex-business',
    title: 'Vertex Global — Corporate Business Website',
    category: 'Business',
    client: 'Vertex Consulting Group (UK)',
    year: '2026',
    loadSpeed: '97 PageSpeed · 1.2s LCP',
    imageUrl: '/src/assets/images/portfolio_business_site_1797145180101.jpg',
    summary:
      'Redesigned a multi-page B2B consulting website with Elementor Pro, featuring interactive revenue metric sections, executive team profiles, and CRM-connected consultation booking.',
    stack: ['WordPress', 'Elementor Pro', 'RankMath SEO', 'WPForms', 'WP Rocket'],
    outcomes: [
      '+142% increase in qualified consultation requests in 90 days',
      'Mobile Lighthouse performance improved from 58 to 97',
      '100% client-editable service landing pages via Elementor global templates',
    ],
    beforeAfter: {
      metricLabel: 'Mobile PageSpeed & Consultation Leads',
      beforeValue: '58 Score · 4.9s Load',
      afterValue: '97 Score · +142% Leads',
    },
    liveUrl: FIVERR_PROFILE_URL,
  },
  {
    id: 'proj-aura-restaurant',
    title: 'Aura Fine Dining — Restaurant & Table Booking',
    category: 'Restaurant',
    client: 'Aura Bistro & Grill (Canada)',
    year: '2026',
    loadSpeed: '95 PageSpeed · 1.4s LCP',
    imageUrl: '/src/assets/images/portfolio_restaurant_site_1797145181982.jpg',
    summary:
      'Crafted an atmospheric culinary showcase with instant table reservation bar, interactive dish filtering, and WooCommerce online takeaway ordering.',
    stack: ['WordPress', 'Elementor Pro', 'WooCommerce', 'Table Booking', 'Yoast SEO'],
    outcomes: [
      '380+ online table reservations processed in the first month',
      'Zero third-party commission fees on direct takeaway orders',
      'Seamless mobile menu navigation for dine-in QR scans',
    ],
    beforeAfter: {
      metricLabel: 'Direct Bookings & Commission Savings',
      beforeValue: 'Third-party PDF Menu',
      afterValue: '380+ Monthly Bookings',
    },
    liveUrl: FIVERR_PROFILE_URL,
  },
  {
    id: 'proj-urban-realestate',
    title: 'Urban Abodes — Real Estate & Map Directory',
    category: 'Real Estate',
    client: 'Urban Abodes Realty (USA)',
    year: '2025',
    loadSpeed: '93 PageSpeed · 1.6s LCP',
    imageUrl: '/src/assets/images/portfolio_realestate_site_1797145182895.jpg',
    summary:
      'Built a fast property directory with split-screen map pins, price and bedroom filters, saved favorites, and agent inquiry forms.',
    stack: ['WordPress', 'Elementor Pro', 'ACF Pro', 'Mapbox / Leaflet', 'Gravity Forms'],
    outcomes: [
      '2.4x longer average visitor session time via split-map filtering',
      'Automated property listing uploads for 15+ agents',
      'Clean mobile drawer filters for on-the-go home buyers',
    ],
    beforeAfter: {
      metricLabel: 'Buyer Engagement & Search Speed',
      beforeValue: 'Static Grid · 1.1m Avg',
      afterValue: 'Split Map · 2.4x Session',
    },
    liveUrl: FIVERR_PROFILE_URL,
  },
  {
    id: 'proj-electra-woocommerce',
    title: 'Electra Store — WooCommerce Tech Flagship',
    category: 'WooCommerce',
    client: 'Electra Audio & Gadgets (Germany)',
    year: '2026',
    loadSpeed: '96 PageSpeed · 1.3s LCP',
    imageUrl: '/src/assets/images/portfolio_ecommerce_site_1797145181928.jpg',
    summary:
      'Developed a high-converting electronics WooCommerce store with AJAX category filtering, variant swatches, sticky mini-cart, and Stripe/PayPal express checkout.',
    stack: ['WordPress', 'WooCommerce', 'WoodMart', 'Elementor Pro', 'Stripe & PayPal'],
    outcomes: [
      '-34% cart abandonment after streamlined 1-page checkout setup',
      'Supports 250+ SKUs with instant search and attribute filters',
      'Automated invoice PDF generation and order tracking emails',
    ],
    beforeAfter: {
      metricLabel: 'Checkout Conversion & Store Speed',
      beforeValue: '4-Step Checkout · 5.2s',
      afterValue: '-34% Abandonment · 1.3s',
    },
    liveUrl: FIVERR_PROFILE_URL,
  },
  {
    id: 'proj-wildguard-landing',
    title: 'WildGuard — Conservation & Campaign Landing Page',
    category: 'Landing Page',
    client: 'WildGuard Foundation (Australia)',
    year: '2025',
    loadSpeed: '98 PageSpeed · 1.0s LCP',
    imageUrl: null,
    summary:
      'Converted a multi-section Figma editorial design into a fast, accessible WordPress campaign landing page with recurring donation integration and impact storytelling.',
    stack: ['WordPress', 'Elementor Pro', 'Figma to WP', 'Mailchimp', 'Cloudflare CDN'],
    outcomes: [
      '4.8% visitor-to-donor conversion rate during launch campaign',
      'Full WCAG AA contrast and keyboard accessibility compliance',
      'Integrated Mailchimp donor onboarding sequence',
    ],
    beforeAfter: {
      metricLabel: 'Campaign Donor Conversion',
      beforeValue: '1.9% Static Form',
      afterValue: '4.8% Recurring Funnel',
    },
    liveUrl: FIVERR_PROFILE_URL,
  },
];

export const FIVERR_GIGS: FiverrGig[] = [
  {
    id: 'gig-responsive-wp',
    title: 'Build responsive wordpress website design',
    badgeTag: 'RESPONSIVE WORDPRESS',
    bannerSubtitle: 'WEBSITE DESIGN',
    bannerAccent: 'emerald',
    previewImageUrl: '/src/assets/images/gig_wordpress_hd_1797686145002.jpg',
    fiverrUrl: FIVERR_PROFILE_URL,
    tiers: {
      basic: {
        label: 'Basic',
        headline: 'STARTER WORDPRESS WEBSITE',
        price: 80,
        summary: 'Up to 3 pages website + social media + contact form + Blog + Speed Optimized',
        deliveryDays: 3,
        revisions: 'Unlimited Revisions',
        included: [
          'Functional WordPress website',
          'Up to 3 responsive pages',
          'Mobile & tablet breakpoint QA',
          'Contact form & social links',
          'Speed & image optimization',
          'SEO-friendly structure',
        ],
      },
      standard: {
        label: 'Standard',
        headline: 'BUSINESS & E-COMMERCE READY',
        price: 120,
        summary: '4-5 Elegant Pages, HD Graphics, Contact Form, Blog & Starter Store Setup',
        deliveryDays: 5,
        revisions: 'Unlimited Revisions',
        included: [
          '4–5 custom responsive pages',
          'Content upload & HD graphics',
          '5 essential plugins configured',
          'E-commerce with 10 products',
          'Stripe / PayPal payment setup',
          'Opt-in form & autoresponder',
          'Speed optimization & hosting setup',
          'Social media integration',
        ],
      },
      premium: {
        label: 'Premium',
        headline: 'COMPLETE ELEMENTOR PRO SUITE',
        price: 220,
        summary: '8-10 Pages Complete Custom Business Website with Elementor Pro, Dynamic Blog & Full SEO',
        deliveryDays: 7,
        revisions: 'Unlimited Revisions',
        included: [
          'Functional custom business site',
          'Up to 10 bespoke pages',
          'Elementor Pro global templates',
          'Content upload & copy formatting',
          '10 premium plugins configured',
          'Full WooCommerce & payment flow',
          'Mailchimp lead capture & popups',
          '90+ PageSpeed optimization',
          'Security hardening & auto backups',
        ],
      },
    },
  },
  {
    id: 'gig-landing-page',
    title: 'Build a unique and responsive wordpress landing page design',
    badgeTag: 'LANDING PAGE',
    bannerSubtitle: 'DESIGN',
    bannerAccent: 'indigo',
    previewImageUrl: '/src/assets/images/gig_landing_hd_1797686147256.jpg',
    fiverrUrl: FIVERR_PROFILE_URL,
    tiers: {
      basic: {
        label: 'Basic',
        headline: 'WORDPRESS LANDING PAGE ELEMENTOR',
        price: 25,
        summary: 'Create a 1-page responsive landing page with 4 sections based on your requirements.',
        deliveryDays: 3,
        revisions: 'Unlimited Revisions',
        included: [
          '1-page responsive landing layout',
          '4 custom-designed sections',
          'Opt-in / contact form setup',
          'Mobile & tablet optimization',
          'Fast delivery with source template',
        ],
      },
      standard: {
        label: 'Standard',
        headline: 'STANDARD LANDING PAGE DESIGN',
        price: 40,
        summary: 'Custom-designed landing page with 7 sections. Professional and responsive to meet your requirements.',
        deliveryDays: 5,
        revisions: 'Unlimited Revisions',
        included: [
          '7 designed sections',
          '5 custom assets',
          'Responsive design',
          'Source File',
          'Content upload',
        ],
      },
      premium: {
        label: 'Premium',
        headline: 'PREMIUM HIGH-CONVERTING FUNNEL',
        price: 75,
        summary: 'Full 10+ section sales or SaaS landing page with animations, speed optimization & autoresponder.',
        deliveryDays: 6,
        revisions: 'Unlimited Revisions',
        included: [
          '10+ custom Elementor sections',
          'Figma / PSD conversion included',
          'Mailchimp & pixel tracking setup',
          'Custom animations & sticky CTA',
          'Speed & on-page SEO optimization',
        ],
      },
    },
  },
  {
    id: 'gig-ecommerce',
    title: 'Design ecommerce website, wordpress woocommerce website',
    badgeTag: 'WOOCOMMERCE',
    bannerSubtitle: 'ECOMMERCE WEBSITE',
    bannerAccent: 'rose',
    previewImageUrl: '/src/assets/images/gig_woocommerce_hd_1797686147609.jpg',
    fiverrUrl: FIVERR_PROFILE_URL,
    tiers: {
      basic: {
        label: 'Basic',
        headline: 'STARTER WOOCOMMERCE STORE',
        price: 60,
        summary: 'Clean 5-page online store with WooCommerce setup, 10 products & payment gateway integration.',
        deliveryDays: 4,
        revisions: 'Unlimited Revisions',
        included: [
          '5 store pages (Home, Shop, Cart, Checkout, Contact)',
          '10 product uploads',
          'Stripe / PayPal integration',
          'Responsive mobile shop layout',
          'Order email notifications',
        ],
      },
      standard: {
        label: 'Standard',
        headline: 'PROFESSIONAL WOOCOMMERCE WEBSITE',
        price: 80,
        summary: 'Standard + Premium Design, SEO friendly 10 pages with additional features + Multi vendors Store',
        deliveryDays: 7,
        revisions: 'Unlimited Revisions',
        included: [
          '10 pages',
          'Functional website',
          '5 custom assets',
          'Responsive design',
          'Content upload',
          '10 plugins/extensions',
          'Multi-vendor & payment setup',
        ],
      },
      premium: {
        label: 'Premium',
        headline: 'ENTERPRISE WOOCOMMERCE FLAGSHIP',
        price: 160,
        summary: 'Complete multi-vendor or high-volume store with 30+ products, AJAX filters, wishlist & speed boost.',
        deliveryDays: 10,
        revisions: 'Unlimited Revisions',
        included: [
          'Up to 15 custom store pages',
          '30 products with variations',
          'AJAX live search & category filter',
          'Wishlist, currency switcher & coupons',
          'Full speed & security optimization',
        ],
      },
    },
  },
  {
    id: 'gig-restaurant',
    title: 'Design a creative wordpress restaurant website',
    badgeTag: 'RESTAURANT',
    bannerSubtitle: 'WEBSITE DESIGN',
    bannerAccent: 'amber',
    previewImageUrl: '/src/assets/images/gig_restaurant_hd_1797686146136.jpg',
    fiverrUrl: FIVERR_PROFILE_URL,
    tiers: {
      basic: {
        label: 'Basic',
        headline: 'SIMPLE RESTAURANT/FOOD WEBSITE',
        price: 30,
        summary: 'Simple Restaurant Website with 1 page, digital menu showcase & reservation contact form.',
        deliveryDays: 4,
        revisions: 'Unlimited Revisions',
        included: [
          '1-page responsive restaurant site',
          'Interactive food menu section',
          'Google Maps location & hours',
          'Table reservation inquiry form',
          'Social media & WhatsApp button',
        ],
      },
      standard: {
        label: 'Standard',
        headline: 'RESTAURANT + TABLE BOOKING',
        price: 50,
        summary: '4-6 page restaurant website with categorized menus, table booking system & gallery.',
        deliveryDays: 6,
        revisions: 'Unlimited Revisions',
        included: [
          '5 responsive pages',
          'Online table reservation calendar',
          'Categorized menu with pricing',
          'Chef & gallery showcase',
          'On-page local SEO setup',
        ],
      },
      premium: {
        label: 'Premium',
        headline: 'PREMIUM QUALITY RESTAURANT/FOOD WEB',
        price: 70,
        summary: '8-14 pages high-quality Restaurant/Food Website including online ordering & all necessary configurations.',
        deliveryDays: 10,
        revisions: 'Unlimited Revisions',
        included: [
          '8-14 pages complete restaurant platform',
          'WooCommerce online food ordering',
          'Table booking & SMS/email alerts',
          'Payment gateway integration',
          'Speed optimization & full training',
        ],
      },
    },
  },
  {
    id: 'gig-custom-coding',
    title: 'Build custom full-stack website with React, Next.js, Node & MongoDB',
    badgeTag: 'CUSTOM CODING',
    bannerSubtitle: 'REACT · NEXT.JS · NODE',
    bannerAccent: 'indigo',
    previewImageUrl: '/src/assets/images/portfolio_business_site_1797145180101.jpg',
    fiverrUrl: FIVERR_PROFILE_URL,
    tiers: {
      basic: {
        label: 'Basic',
        headline: 'RESPONSIVE REACT & TAILWIND UI',
        price: 120,
        summary: 'Clean component-driven 3-page business frontend or landing experience in React & Tailwind CSS.',
        deliveryDays: 4,
        revisions: 'Unlimited Revisions',
        included: [
          'Responsive React & Tailwind CSS UI',
          'Up to 3 custom pages or views',
          'Interactive forms & smooth transitions',
          'Mobile-first & semantic SEO markup',
          'Clean GitHub source code handover',
        ],
      },
      standard: {
        label: 'Standard',
        headline: 'FULL-STACK NEXT.JS / EXPRESS APP',
        price: 220,
        summary: '5-7 page dynamic web app with Express REST API, MongoDB or Firebase database & lead capture.',
        deliveryDays: 7,
        revisions: 'Unlimited Revisions',
        included: [
          '5-7 dynamic React / Next.js pages',
          'Node.js & Express.js REST API routes',
          'MongoDB or Firebase Firestore database',
          'User auth & contact lead storage',
          '95+ Lighthouse speed optimization',
          'Full deployment & source handover',
        ],
      },
      premium: {
        label: 'Premium',
        headline: 'ENTERPRISE FULL-STACK + ADMIN CMS',
        price: 380,
        summary: 'Complete custom web platform with private Admin CMS dashboard, role-based auth & payment setup.',
        deliveryDays: 12,
        revisions: 'Unlimited Revisions',
        included: [
          '10+ modular custom pages & views',
          'Live Admin Backend CMS to edit everything',
          'MongoDB / SQL + Firebase Auth RBAC',
          'Payment gateway & email notifications',
          'Automated tests & production deployment',
          '30-day priority technical support',
        ],
      },
    },
  },
];

export const ESTIMATOR_SITE_OPTIONS: EstimatorSiteOption[] = [
  {
    id: 'landing',
    label: 'Landing Page',
    serviceTitle: 'Landing Page Design',
    basePrice: 40,
    includedPages: 1,
    pricePerExtraPage: 20,
    baseDays: 3,
    summary: 'High-converting sales or SaaS funnel in Elementor Pro',
  },
  {
    id: 'business',
    label: 'Business Website',
    serviceTitle: 'Business Website Development',
    basePrice: 80,
    includedPages: 4,
    pricePerExtraPage: 15,
    baseDays: 4,
    summary: 'Corporate presence, blog, contact forms & local SEO',
  },
  {
    id: 'woocommerce',
    label: 'WooCommerce Store',
    serviceTitle: 'WooCommerce E-commerce Websites',
    basePrice: 100,
    includedPages: 5,
    pricePerExtraPage: 15,
    baseDays: 6,
    summary: 'Complete online storefront with cart, checkout & SKU catalog',
  },
  {
    id: 'restaurant',
    label: 'Restaurant & Booking',
    serviceTitle: 'Custom WordPress Website Design',
    basePrice: 70,
    includedPages: 5,
    pricePerExtraPage: 15,
    baseDays: 5,
    summary: 'Interactive menus, table booking & online food ordering',
  },
];

export const ESTIMATOR_ADDONS: EstimatorAddon[] = [
  {
    id: 'figma-to-wp',
    label: 'Figma / PSD to WordPress',
    description: 'Pixel-accurate conversion from your design file',
    price: 35,
    extraDays: 1,
  },
  {
    id: 'payment-gateway',
    label: 'Stripe & PayPal Setup',
    description: 'Live checkout, tax & shipping rules configured',
    price: 25,
    extraDays: 1,
  },
  {
    id: 'speed-boost',
    label: '95+ Speed Optimization',
    description: 'WebP images, caching, minification & Core Web Vitals',
    price: 30,
    extraDays: 1,
  },
  {
    id: 'multilingual',
    label: 'Multi-Language (WPML)',
    description: 'Language switcher & translated page structure',
    price: 40,
    extraDays: 1,
  },
  {
    id: 'yoast-seo',
    label: 'On-Page SEO Setup',
    description: 'Yoast / RankMath schema, sitemap & meta tags',
    price: 25,
    extraDays: 1,
  },
  {
    id: 'mailchimp',
    label: 'Mailchimp & Popups',
    description: 'Lead capture opt-in forms & email automation',
    price: 20,
    extraDays: 0,
  },
];

export const SPEED_BENCHMARK_METRICS: SpeedMetricItem[] = [
  {
    label: 'Google PageSpeed Score (Mobile)',
    beforeValue: '42 / 100',
    afterValue: '97 / 100',
    beforeScore: 42,
    afterScore: 97,
    note: 'Eliminated render-blocking scripts & unused CSS',
  },
  {
    label: 'Largest Contentful Paint (LCP)',
    beforeValue: '5.8 sec',
    afterValue: '1.1 sec',
    beforeScore: 28,
    afterScore: 94,
    note: 'Critical hero preloading + server page caching',
  },
  {
    label: 'Total Page Payload Weight',
    beforeValue: '4.2 MB',
    afterValue: '780 KB',
    beforeScore: 30,
    afterScore: 92,
    note: 'Next-gen WebP compression & font subsetting',
  },
  {
    label: 'GTmetrix Grade & TTFB',
    beforeValue: 'D (61%)',
    afterValue: 'A (98%)',
    beforeScore: 48,
    afterScore: 98,
    note: 'Database cleanup & lightweight Elementor DOM',
  },
];

export const CLIENT_FAQS: FaqItem[] = [
  {
    id: 'faq-edit',
    question: 'Will I be able to edit text, images, and products myself after launch?',
    answer:
      'Yes. Every site is built using clean Elementor Pro global templates and standard WordPress controls, plus I provide a quick walkthrough so you can update pages, prices, and blog posts without touching code.',
  },
  {
    id: 'faq-start',
    question: 'What do you need from me to get started on my WordPress website?',
    answer:
      'Just your WordPress hosting/cPanel login (or I can help set it up), your logo, brand colors, page copy or reference websites, and any Figma/PSD files if you already have a layout.',
  },
  {
    id: 'faq-figma',
    question: 'Can you convert my Figma, PSD, or XD mockup into a responsive WordPress site?',
    answer:
      'Yes—converting Figma, PSD, and reference pages into pixel-accurate, mobile-responsive Elementor Pro websites is one of my core specialties, with careful breakpoint QA on desktop, tablet, and mobile.',
  },
  {
    id: 'faq-support',
    question: 'Do you offer revisions and post-delivery website maintenance?',
    answer:
      'All Fiverr packages include unlimited revisions during the build, and I offer ongoing maintenance covering plugin updates, backups, security hardening, and speed checks whenever your business grows.',
  },
  {
    id: 'faq-custom-code',
    question: 'Do you also build custom-coded websites (without WordPress)?',
    answer:
      'Yes! Alongside WordPress & Elementor Pro, I build custom-coded websites and full-stack web applications using HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Firebase, and MongoDB—complete with clean GitHub source code and deployment.',
  },
];

export const ACHIEVEMENTS: AchievementStat[] = [
  {
    label: 'Websites Delivered',
    value: '120+',
    context: 'Across business, SaaS & WooCommerce',
  },
  {
    label: 'Fiverr Client Rating',
    value: '5.0 / 5',
    context: 'Verified international reviews',
  },
  {
    label: 'On-Time Delivery',
    value: '98%',
    context: 'Consistent milestone reliability',
  },
  {
    label: 'Countries Served',
    value: '18+',
    context: 'USA, UK, Canada, EU & Australia',
  },
];

export const FIVERR_REVIEWS: ClientReview[] = [
  {
    id: 'rev-1',
    clientName: 'Marcus Vance',
    role: 'Founder, Vertex Consulting',
    country: 'United Kingdom',
    rating: 5,
    projectType: 'Business Website Redesign',
    quote:
      'Our old site took 6 seconds to load on mobile. Rakib rebuilt every page in Elementor Pro in five days, hit 97 on PageSpeed, and doubled our consultation leads within the first month.',
  },
  {
    id: 'rev-2',
    clientName: 'Elena Lindqvist',
    role: 'Co-Owner, Aura Bistro',
    country: 'Canada',
    rating: 5,
    projectType: 'Restaurant & Booking Site',
    quote:
      'Rakib understood our restaurant brand immediately. The reservation bar and mobile menu work effortlessly, and he walked us through editing daily specials without touching code.',
  },
  {
    id: 'rev-3',
    clientName: 'Daniel Richter',
    role: 'Director, Electra Audio',
    country: 'Germany',
    rating: 5,
    projectType: 'WooCommerce E-commerce',
    quote:
      'Clean communication, sharp eye for spacing, and zero broken plugins. Our WooCommerce checkout is faster than ever and Stripe/PayPal integration worked right out of the box.',
  },
];

export const MARQUEE_KEYWORDS = [
  'WORDPRESS',
  'ELEMENTOR',
  'CUSTOM CODE',
  'REACT & NEXT.JS',
  'WOOCOMMERCE',
  'LANDING PAGE',
  'SPEED OPTIMIZATION',
];

export const CLIENT_PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'discovery',
    number: '01',
    title: 'Discovery & Clear Scope',
    timing: 'Day 1 · 30-Min Alignment',
    summary:
      'Share your business goals, reference sites, or Figma/PSD files. I map out the exact page structure, plugin stack, and fixed delivery timeline before you spend a dollar.',
    deliverables: [
      'Confirmed sitemap & section wireframe plan',
      'Theme & lightweight plugin architecture audit',
      'Clear Fiverr milestone schedule & fixed quote',
    ],
    clientEffort: 'Just share your logo, text/links, or reference URLs',
    milestonePromise: 'No hidden upsells or surprise scope fees',
  },
  {
    id: 'staging',
    number: '02',
    title: 'Staging Build & Live Preview',
    timing: 'Days 2–4 · Interactive Review',
    summary:
      'I build your website on a private staging URL using Elementor Pro global styles so you can click through real pages, test forms, and request refinements in real time.',
    deliverables: [
      'Pixel-accurate desktop, tablet & mobile layouts',
      'Custom Elementor Pro headers, footers & brand tokens',
      'Live staging link for hands-on review & unlimited tweaks',
    ],
    clientEffort: 'Review the live link and leave feedback in plain words',
    milestonePromise: 'Unlimited revisions until layout matches your vision',
  },
  {
    id: 'optimization',
    number: '03',
    title: 'Speed, SEO & Checkout QA',
    timing: 'Days 4–5 · Technical Polish',
    summary:
      'Every image is compressed to WebP, caching and schema SEO are configured, and every checkout flow, contact form, and mobile breakpoint is stress-tested.',
    deliverables: [
      '95+ Google PageSpeed & Core Web Vitals optimization',
      'Yoast / RankMath metadata, sitemap & OpenGraph setup',
      'Tested Stripe/PayPal checkout & spam-protected lead forms',
    ],
    clientEffort: 'Zero technical work—all QA verified before launch',
    milestonePromise: 'Verified sub-2s load speed report included',
  },
  {
    id: 'launch',
    number: '04',
    title: 'Zero-Downtime Launch & Handover',
    timing: 'Launch Day · Handover',
    summary:
      'I migrate the finished build cleanly to your live domain with SSL and automated backups, plus a custom Elementor walkthrough so your team can edit anything without code.',
    deliverables: [
      'Zero-downtime domain migration & SSL verification',
      'Personalized Elementor Pro editing video guide',
      '14 days of complimentary post-launch support',
    ],
    clientEffort: 'Approve final live site & take full admin ownership',
    milestonePromise: '100% ownership + 14-day free post-launch support',
  },
];

export const CLIENT_GUARANTEES: ClientGuarantee[] = [
  {
    id: 'speed',
    title: '95+ PageSpeed Target',
    detail: 'Clean DOM, WebP assets, and server caching tuned for fast mobile conversions.',
  },
  {
    id: 'revisions',
    title: 'Unlimited Revisions',
    detail: 'Refine spacing, typography, and sections during build until you are 100% happy.',
  },
  {
    id: 'ownership',
    title: 'Zero-Code Editing Guide',
    detail: 'Custom walkthrough included so you can update text, prices, and blogs anytime.',
  },
  {
    id: 'support',
    title: '14-Day Free Support',
    detail: 'Complimentary post-launch tweaks, plugin checks, and backup peace of mind.',
  },
];

export const QUICK_BRIEF_TEMPLATES: BriefStarterTemplate[] = [
  {
    id: 'business-redesign',
    label: 'Business Website Redesign',
    service: 'Responsive Website Redesign',
    budgetEn: '$80 – $150 (Business Website)',
    budgetBn: '$80 – $150 (বিজনেস ওয়েবসাইট)',
    messageEn:
      'Hi Rakib, I want to redesign my 5-page business website in Elementor Pro for a cleaner modern look, mobile responsiveness, and 95+ PageSpeed.',
    messageBn:
      'হ্যালো রাকিব, আমি আমার ৫-পেজের বিজনেস ওয়েবসাইটটি Elementor Pro দিয়ে আধুনিক, মোবাইল-রেসপনসিভ এবং ৯৫+ পেজস্পিডে রিডিজাইন করতে চাই।',
  },
  {
    id: 'woocommerce-store',
    label: 'WooCommerce Store',
    service: 'WooCommerce E-commerce Websites',
    budgetEn: '$150 – $300 (WooCommerce / Custom)',
    budgetBn: '$150 – $300 (WooCommerce / কাস্টম)',
    messageEn:
      'Hi Rakib, I need a complete WooCommerce online store with product variations, Stripe & PayPal checkout, and fast mobile filtering.',
    messageBn:
      'হ্যালো রাকিব, আমার প্রোডাক্ট ভ্যারিয়েশন, Stripe ও PayPal পেমেন্ট এবং দ্রুত মোবাইল ফিল্টারিংসহ একটি পূর্ণাঙ্গ WooCommerce স্টোর প্রয়োজন।',
  },
  {
    id: 'figma-to-wp',
    label: 'Figma to WordPress',
    service: 'Custom WordPress Website Design',
    budgetEn: '$80 – $150 (Business Website)',
    budgetBn: '$80 – $150 (বিজনেস ওয়েবসাইট)',
    messageEn:
      'Hi Rakib, I have a Figma design ready and need a pixel-accurate, easy-to-edit WordPress Elementor Pro build with on-page SEO.',
    messageBn:
      'হ্যালো রাকিব, আমার Figma ডিজাইন প্রস্তুত আছে—সেটি থেকে পিক্সেল-পারফেক্ট ও সহজে এডিটযোগ্য Elementor Pro ওয়ার্ডপ্রেস সাইট বানাতে চাই।',
  },
  {
    id: 'speed-fix',
    label: 'Speed & SEO Boost',
    service: 'WordPress Speed Optimization',
    budgetEn: '$25 – $75 (Landing Page)',
    budgetBn: '$25 – $75 (ল্যান্ডিং পেজ)',
    messageEn:
      'Hi Rakib, my existing WordPress site loads slowly on mobile. I need Core Web Vitals optimization to reach 90+ PageSpeed without breaking layouts.',
    messageBn:
      'হ্যালো রাকিব, আমার বর্তমান ওয়ার্ডপ্রেস সাইটটি মোবাইলে স্লো লোড হচ্ছে। ডিজাইন ঠিক রেখে ৯০+ PageSpeed ও Core Web Vitals অপ্টিমাইজেশন চাই।',
  },
];

