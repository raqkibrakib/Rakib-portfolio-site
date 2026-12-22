import {
  EstimatorSiteType,
  GigTierKey,
  PortfolioCategory,
  SectionId,
} from './portfolioData';

export type Language = 'en' | 'bn';

export interface TranslationPack {
  nav: Record<SectionId, string>;
  hireOnFiverr: string;
  visitFiverr: string;
  backToTop: string;
  backendAdminBtn: string;
  hero: {
    kicker: string;
    greetingPrefix: string;
    greetingName: string;
    creativeWord: string;
    roles: string[];
    bio: string;
    hireCta: string;
    portfolioCta: string;
    estimateCta: string;
    proofStrip: Array<{
      value: string;
      label: string;
    }>;
  };
  about: {
    kicker: string;
    heading: string;
    ambitionTitle: string;
    paragraph1: string;
    paragraph2: string;
    yearsLabel: string;
    websitesLabel: string;
    ratingLabel: string;
    startProject: string;
    downloadCv: string;
    fiverrProfile: string;
    previewKicker: string;
    previewTitle: string;
    viewportLabels: {
      desktop: string;
      tablet: string;
      mobile: string;
    };
    viewportWidthLabels: {
      desktop: string;
      tablet: string;
      mobile: string;
    };
    speedBadge: string;
    techSummary: string;
  };
  services: {
    kicker: string;
    heading: string;
    offerTitle: string;
    offerSubtitle: string;
    countLabel: string;
    requestQuote: string;
    packagesKicker: string;
    packagesHeading: string;
    packagesSubtitle: string;
    starterLabel: string;
    essentialBadge: string;
    mostPopular: string;
    recommendedBadge: string;
    fullScaleLabel: string;
    allInOneBadge: string;
    perProject: string;
    includedLabel: string;
    chooseTierPrefix: string;
    orderFiverrShort: string;
    packageAssurance: string;
    openEstimatorLink: string;
    packageTracks: Record<string, string>;
    items: Record<
      string,
      {
        title: string;
        description: string;
        deliverableHint: string;
      }
    >;
  };
  skills: {
    kicker: string;
    heading: string;
    experienceTab: string;
    educationTab: string;
    readMore: string;
    showLess: string;
    performance: string;
    pillarsKicker: string;
    pillarsTitle: string;
    downloadFullCv: string;
    downloadCompleteCv: string;
    cards: Record<
      string,
      {
        kicker: string;
        title: string;
      }
    >;
    codingSection: {
      kicker: string;
      heading: string;
      subtitle: string;
      marqueeKicker: string;
      marqueeHint: string;
      allFilter: string;
      frontendFilter: string;
      backendFilter: string;
      cmsFilter: string;
    };
    pillars: Record<
      string,
      {
        title: string;
        highlight: string;
        description: string;
      }
    >;
    education: Record<
      string,
      {
        title: string;
        period: string;
        details: string[];
      }
    >;
  };
  portfolio: {
    kicker: string;
    heading: string;
    categories: Record<PortfolioCategory, string>;
    introHello: string;
    introName: string;
    introSubPrefix: string;
    introSubHighlight: string;
    introSubSuffix: string;
    platforms: string[];
    packagesKicker: string;
    packagesHeading: string;
    packagesSubtitle: string;
    tierLabels: Record<GigTierKey, string>;
    revisionsLabel: string;
    whatsIncluded: string;
    tapHere: string;
    close: string;
    fiverrGigBtn: string;
    askPackage: string;
    enlargeLabel: string;
    modal: {
      overview: string;
      outcomes: string;
      measuredSpeed: string;
      techStack: string;
      requestSimilar: string;
      orderFiverr: string;
      closeDetails: string;
      impactHeading: string;
      beforeLabel: string;
      afterLabel: string;
    };
  };
  estimator: {
    kicker: string;
    heading: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    fromPrefix: string;
    pageSingular: string;
    pagePlural: string;
    estimatedInvestment: string;
    basePackage: string;
    additionalPages: string;
    selectedAddons: string;
    includedPowerUps: string;
    turnaroundTime: string;
    applyBtn: string;
    customOfferBtn: string;
    siteOptions: Record<
      EstimatorSiteType,
      {
        label: string;
        summary: string;
      }
    >;
    addons: Record<
      string,
      {
        label: string;
        description: string;
      }
    >;
    speedKicker: string;
    speedHeading: string;
    speedBeforeTab: string;
    speedAfterTab: string;
    speedMetrics: Array<{
      label: string;
      note: string;
    }>;
    faqKicker: string;
    faqHeading: string;
    faqs: Record<
      string,
      {
        question: string;
        answer: string;
      }
    >;
  };
  process: {
    kicker: string;
    heading: string;
    subtitle: string;
    deliverablesLabel: string;
    effortLabel: string;
    guaranteeLabel: string;
    startStepBtn: string;
    steps: Record<
      'discovery' | 'staging' | 'optimization' | 'launch',
      {
        title: string;
        timing: string;
        summary: string;
        deliverables: string[];
        clientEffort: string;
        milestonePromise: string;
      }
    >;
    guaranteesKicker: string;
    guarantees: Record<
      string,
      {
        title: string;
        detail: string;
      }
    >;
  };
  testimonials: {
    kicker: string;
    heading: string;
    verifiedBadge: string;
    stats: Array<{
      label: string;
      context: string;
    }>;
  };
  contact: {
    kicker: string;
    heading: string;
    subtitle: string;
    directEmail: string;
    copyEmail: string;
    copiedEmail: string;
    phoneWhatsapp: string;
    locationAvailability: string;
    availabilityNote: string;
    platformsSocials: string;
    whatsappBtn: string;
    quickBriefLabel: string;
    quickBriefHint: string;
    briefLabels: Record<string, string>;
    yourName: string;
    namePlaceholder: string;
    emailAddress: string;
    emailPlaceholder: string;
    serviceNeeded: string;
    estimatedBudget: string;
    projectDetails: string;
    messagePlaceholder: string;
    sendMessageBtn: string;
    receivedTitle: string;
    receivedBodyPrefix: string;
    receivedBodyMiddle: string;
    receivedBodyEnd: string;
    continueFiverr: string;
    sendAnother: string;
    budgetOptions: string[];
  };
  footer: {
    tagline: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  en: {
    nav: {
      home: 'HOME',
      about: 'ABOUT ME',
      service: 'SERVICE',
      skills: 'SKILLS',
      portfolio: 'PORTFOLIO',
      contact: 'CONTACT',
    },
    hireOnFiverr: 'Hire on Fiverr',
    visitFiverr: 'Visit Fiverr Profile',
    backToTop: 'Back to top',
    backendAdminBtn: 'Backend Admin',
    hero: {
      kicker: 'Website Designer & Fiverr Freelancer',
      greetingPrefix: 'HI, I AM ',
      greetingName: 'RAKIB!',
      creativeWord: 'CREATIVE',
      roles: [
        'Website Designer',
        'WordPress Developer',
        'Custom Code Developer',
        'Elementor Expert',
        'WooCommerce Builder',
      ],
      bio: "Hi, I am Rakib. I build responsive, fast, SEO-optimized WordPress & Elementor Pro websites as well as custom-coded websites and web apps using HTML, CSS, JavaScript, React, Next.js, Node.js, and Firebase/MongoDB. Let's work together to boost your business!",
      hireCta: 'Hire Me on Fiverr',
      portfolioCta: 'View Portfolio',
      estimateCta: 'Free Scope Estimate',
      proofStrip: [
        { value: '120+', label: 'Websites Built' },
        { value: '5.0 ★', label: 'Verified Fiverr Rating' },
        { value: '95+', label: 'PageSpeed Standard' },
        { value: '< 1 Hr', label: 'Avg. Response Time' },
      ],
    },
    about: {
      kicker: 'ABOUT ME',
      heading: 'Crafting stories through design and innovation',
      ambitionTitle: 'Rakib Hossain — My Ambition',
      paragraph1:
        'I am Rakib, an expert in designing WordPress websites using Elementor Pro. I specialize in creating responsive, fast, SEO-optimized websites, including business websites, landing pages, e-commerce sites, restaurant sites, and more. I can also convert PSD, Figma, or web pages/themes cleanly into WordPress sites.',
      paragraph2:
        "Whether you need a custom WooCommerce storefront with Stripe & PayPal payments, a Figma-to-WordPress conversion, or a custom-coded React, Next.js & Node.js web application from scratch, every build is fast, clean, and easy to manage. Let's work together to boost your business.",
      yearsLabel: 'Experience',
      websitesLabel: 'Websites Built',
      ratingLabel: 'Fiverr Rating',
      startProject: 'Start a Project',
      downloadCv: 'Download CV (PDF)',
      fiverrProfile: 'Fiverr Profile',
      previewKicker: 'Responsive Craft',
      previewTitle: 'Elementor Pro Live Breakpoint Preview',
      viewportLabels: {
        desktop: 'Desktop',
        tablet: 'Tablet',
        mobile: 'Mobile',
      },
      viewportWidthLabels: {
        desktop: '1440px · Desktop View',
        tablet: '768px · Tablet View',
        mobile: '390px · Mobile View',
      },
      speedBadge: '97 PageSpeed',
      techSummary: 'WordPress · Elementor Pro · WooCommerce · React · Next.js · Node.js',
    },
    services: {
      kicker: 'MY SERVICE',
      heading: 'Precision and Passion in Website Design: Your Vision, Our Expertise',
      offerTitle: 'Services I Offer :',
      offerSubtitle: 'Select any service below to request a tailored quote or preview matching packages.',
      countLabel: '9 WP & Custom Code Services',
      requestQuote: 'Request Quote',
      packagesKicker: 'SERVICE PACKAGES & PRICING',
      packagesHeading: 'Basic, Standard & Premium Website Packages',
      packagesSubtitle:
        'Select a service category below to compare transparent pricing, delivery speed, and included deliverables side by side.',
      starterLabel: 'Starter',
      essentialBadge: 'Essential',
      mostPopular: 'Most Popular',
      recommendedBadge: 'Best Value',
      fullScaleLabel: 'Enterprise',
      allInOneBadge: 'All-In-One',
      perProject: '/ project',
      includedLabel: 'Included Deliverables',
      chooseTierPrefix: 'Choose',
      orderFiverrShort: 'Order via Fiverr',
      packageAssurance:
        'All packages include mobile responsiveness, clean Elementor or code structure & post-delivery support.',
      openEstimatorLink: 'Need custom page count? Open Budget Calculator',
      packageTracks: {
        'gig-responsive-wp': 'WordPress Website',
        'gig-ecommerce': 'WooCommerce Store',
        'gig-landing-page': 'Landing Page',
        'gig-restaurant': 'Restaurant Site',
        'gig-custom-coding': 'Custom Coding (React/Next)',
      },
      items: {
        'custom-wp': {
          title: 'Custom WordPress Website Design',
          description:
            'Bespoke, brand-aligned WordPress websites built from scratch or converted cleanly from Figma, XD, and PSD designs.',
          deliverableHint: 'Pixel-accurate responsive layouts',
        },
        'elementor-design': {
          title: 'Elementor Website Design',
          description:
            'Modular, easy-to-edit Elementor Pro templates with custom headers, dynamic content, and smooth micro-interactions.',
          deliverableHint: 'Zero-code client editing',
        },
        'business-dev': {
          title: 'Business Website Development',
          description:
            'Trust-building corporate and agency websites engineered for lead capture, clear service hierarchy, and local SEO.',
          deliverableHint: 'Lead forms & CRM ready',
        },
        woocommerce: {
          title: 'WooCommerce E-commerce Websites',
          description:
            'Complete online stores with product variations, Stripe/PayPal payment gateways, multi-vendor support, and fast checkout.',
          deliverableHint: 'Conversion-focused storefront',
        },
        'landing-page': {
          title: 'Landing Page Design',
          description:
            'High-converting single-page sales funnels, SaaS launches, and promotional pages designed to maximize ad ROI.',
          deliverableHint: 'Fast 3-day turnaround',
        },
        redesign: {
          title: 'Responsive Website Redesign',
          description:
            'Modernize outdated WordPress sites into crisp mobile-first experiences without losing search rankings or content.',
          deliverableHint: 'Desktop, tablet & mobile QA',
        },
        'speed-opt': {
          title: 'WordPress Speed Optimization',
          description:
            'Core Web Vitals tuning, image compression, caching, and database cleanup to achieve 90+ PageSpeed scores.',
          deliverableHint: 'Sub-2s load performance',
        },
        maintenance: {
          title: 'Website Maintenance',
          description:
            'Scheduled backups, plugin and core updates, malware hardening, uptime monitoring, and ongoing Elementor support.',
          deliverableHint: 'Security & peace of mind',
        },
        'custom-code-web': {
          title: 'Custom Coded Website Development',
          description:
            'Modern, ultra-fast websites and full-stack web apps built from scratch with HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Firebase & MongoDB.',
          deliverableHint: 'Clean GitHub source code',
        },
      },
    },
    skills: {
      kicker: 'MY SKILLS',
      heading: 'Crafting Stories through Design and Imagination',
      experienceTab: 'Experience',
      educationTab: 'Education',
      readMore: 'Read More',
      showLess: 'Show Less',
      performance: 'Performance',
      pillarsKicker: 'CORE SPECIALTIES',
      pillarsTitle: 'Work Experience Highlights',
      downloadFullCv: 'Download Full CV (PDF)',
      downloadCompleteCv: 'Download Complete CV (PDF)',
      cards: {
        'skills-professional': {
          kicker: 'My Skills Professional',
          title: 'WordPress Designer & Elementor Expert',
        },
        'wp-work-includes': {
          kicker: 'My WordPress work includes;',
          title: 'End-to-End Delivery & CMS Workflow',
        },
        'wp-technical-stack': {
          kicker: 'Technical & Optimization Stack;',
          title: 'Performance, Security & Growth',
        },
        'coding-tech-stack': {
          kicker: 'Coding Website Technologies;',
          title: 'Frontend, Full-Stack & Custom Code Architecture',
        },
      },
      codingSection: {
        kicker: 'CODING WEBSITE STACK',
        heading: 'Modern Code & Full-Stack Technologies',
        subtitle: 'Custom-coded React, Next.js, TypeScript, PHP, Node.js, MongoDB, and cloud database capabilities alongside WordPress.',
        marqueeKicker: 'Web Design & Full-Stack Toolbelt',
        marqueeHint: 'Hover any tile to pause scroll',
        allFilter: 'All Tech',
        frontendFilter: 'Frontend',
        backendFilter: 'Backend & DB',
        cmsFilter: 'CMS & Tooling',
      },
      pillars: {
        'wp-mastery': {
          title: 'WordPress Mastery',
          highlight: 'End-to-end CMS engineering',
          description:
            'Seamless installation, hosting setup, domain migration, custom theme development, plugin configuration, speed optimization, and robust security hardening.',
        },
        'ecommerce-powerhouse': {
          title: 'E-commerce Powerhouse',
          highlight: 'WooCommerce & checkout ready',
          description:
            'High-converting WooCommerce stores with seamless Stripe & PayPal payments, product variations, subscriptions, and online booking systems.',
        },
        'elementor-pro': {
          title: 'Elementor Pro',
          highlight: 'Client-friendly editing',
          description:
            'Clean, drag-and-drop responsive design systems that empower clients to update copy, imagery, and new landing pages without writing code.',
        },
        'seo-optimization': {
          title: 'SEO Optimization',
          highlight: 'Search-ready architecture',
          description:
            'Technical structure, semantic hierarchy, and Yoast SEO / RankMath setup designed to boost search visibility and organic traffic.',
        },
        'multi-platform': {
          title: 'Multi-Platform Expert',
          highlight: 'Canva & Mailchimp workflows',
          description:
            'Beyond WordPress, experienced with Mailchimp email automation, Canva visual brand assets, and smooth cross-platform workflows.',
        },
      },
      education: {
        ssc: {
          title: 'Secondary School Certificate (S.S.C)',
          period: '2016–2017 (Exam: 2018)',
          details: [
            'Board of Intermediate and Secondary Education, Dhaka, Bangladesh',
            'Serial No: DBSC 8267811 · DBCSC 18340783',
            'Registration No: 1510616756/2016-2017',
            'Exam Year: 2018',
          ],
        },
        hsc: {
          title: 'Higher Secondary Certificate (H.S.C)',
          period: '2018–2019 (Passing: 2020)',
          details: [
            'Institution: Kurmitola High School & College',
            'Group: Business Studies · Board: Dhaka',
            'Roll No: 723492 · Reg. No: 1510616756/2018-2019',
            'Passing Year: 2020',
          ],
        },
      },
    },
    portfolio: {
      kicker: 'MY RECENT PORTFOLIO',
      heading: 'Elevate your brand to new heights with our portfolio',
      categories: {
        All: 'All',
        Business: 'Business',
        WooCommerce: 'WooCommerce',
        Restaurant: 'Restaurant',
        'Real Estate': 'Real Estate',
        'Landing Page': 'Landing Page',
      },
      introHello: 'Hello, ',
      introName: 'Rakib Hossain',
      introSubPrefix: 'A passionate ',
      introSubHighlight: 'freelancer',
      introSubSuffix: ' who specializes in',
      platforms: ['Fiverr', 'WordPress', 'Elementor Pro', 'WooCommerce'],
      packagesKicker: 'FIVERR PACKAGES',
      packagesHeading: 'Featured Fiverr Gigs & Transparent Packages',
      packagesSubtitle:
        'Click any gig banner to enlarge, or switch Basic, Standard, and Premium tiers below.',
      tierLabels: {
        basic: 'Basic',
        standard: 'Standard',
        premium: 'Premium',
      },
      revisionsLabel: 'Unlimited Revisions',
      whatsIncluded: "What's Included :",
      tapHere: 'TAP HERE',
      close: 'CLOSE',
      fiverrGigBtn: 'Fiverr gig',
      askPackage: 'Ask a question about this package',
      enlargeLabel: 'Enlarge gig banner',
      modal: {
        overview: 'Project Overview',
        outcomes: 'Key Results & Deliverables',
        measuredSpeed: 'Measured Speed',
        techStack: 'Tech Stack',
        requestSimilar: 'Request Similar Website',
        orderFiverr: 'Order on Fiverr',
        closeDetails: 'Close project details',
        impactHeading: 'Measured Client Impact',
        beforeLabel: 'Before',
        afterLabel: 'After Rakib',
      },
    },
    estimator: {
      kicker: 'PROJECT CALCULATOR',
      heading: 'Interactive WordPress Scope & Budget Estimator',
      subtitle:
        'Configure your website type, page count, and Elementor add-ons to preview an instant Fiverr-aligned estimate and send your exact scope straight to the contact form.',
      step1: '1. Choose Website Type',
      step2: '2. Total Pages Needed',
      step3: '3. Power-Up Features & Integrations',
      fromPrefix: 'From',
      pageSingular: 'page',
      pagePlural: 'pages',
      estimatedInvestment: 'Estimated Investment',
      basePackage: 'Base Package',
      additionalPages: 'Additional Pages',
      selectedAddons: 'Selected Add-ons',
      includedPowerUps: 'Included Power-Ups',
      turnaroundTime: 'Turnaround Time',
      applyBtn: 'Use Estimate in Contact Form',
      customOfferBtn: 'Request Custom Offer on Fiverr',
      siteOptions: {
        landing: {
          label: 'Landing Page',
          summary: 'High-converting sales or SaaS funnel in Elementor Pro',
        },
        business: {
          label: 'Business Website',
          summary: 'Corporate presence, blog, contact forms & local SEO',
        },
        woocommerce: {
          label: 'WooCommerce Store',
          summary: 'Complete online storefront with cart, checkout & SKU catalog',
        },
        restaurant: {
          label: 'Restaurant & Booking',
          summary: 'Interactive menus, table booking & online food ordering',
        },
      },
      addons: {
        'figma-to-wp': {
          label: 'Figma / PSD to WordPress',
          description: 'Pixel-accurate conversion from your design file',
        },
        'payment-gateway': {
          label: 'Stripe & PayPal Setup',
          description: 'Live checkout, tax & shipping rules configured',
        },
        'speed-boost': {
          label: '95+ Speed Optimization',
          description: 'WebP images, caching, minification & Core Web Vitals',
        },
        multilingual: {
          label: 'Multi-Language (WPML)',
          description: 'Language switcher & translated page structure',
        },
        'yoast-seo': {
          label: 'On-Page SEO Setup',
          description: 'Yoast / RankMath schema, sitemap & meta tags',
        },
        mailchimp: {
          label: 'Mailchimp & Popups',
          description: 'Lead capture opt-in forms & email automation',
        },
      },
      speedKicker: 'SPEED BENCHMARK',
      speedHeading: 'Before vs. After Optimization',
      speedBeforeTab: 'Before (42)',
      speedAfterTab: 'After Rakib (97)',
      speedMetrics: [
        {
          label: 'Google PageSpeed Score (Mobile)',
          note: 'Eliminated render-blocking scripts & unused CSS',
        },
        {
          label: 'Largest Contentful Paint (LCP)',
          note: 'Critical hero preloading + server page caching',
        },
        {
          label: 'Total Page Payload Weight',
          note: 'Next-gen WebP compression & font subsetting',
        },
        {
          label: 'GTmetrix Grade & TTFB',
          note: 'Database cleanup & lightweight Elementor DOM',
        },
      ],
      faqKicker: 'CLIENT ANSWERS',
      faqHeading: 'Frequently Asked Questions',
      faqs: {
        'faq-edit': {
          question: 'Will I be able to edit text, images, and products myself after launch?',
          answer:
            'Yes. Every site is built using clean Elementor Pro global templates and standard WordPress controls, plus I provide a quick walkthrough so you can update pages, prices, and blog posts without touching code.',
        },
        'faq-start': {
          question: 'What do you need from me to get started on my WordPress website?',
          answer:
            'Just your WordPress hosting/cPanel login (or I can help set it up), your logo, brand colors, page copy or reference websites, and any Figma/PSD files if you already have a layout.',
        },
        'faq-figma': {
          question: 'Can you convert my Figma, PSD, or XD mockup into a responsive WordPress site?',
          answer:
            'Yes—converting Figma, PSD, and reference pages into pixel-accurate, mobile-responsive Elementor Pro websites is one of my core specialties, with careful breakpoint QA on desktop, tablet, and mobile.',
        },
        'faq-support': {
          question: 'Do you offer revisions and post-delivery website maintenance?',
          answer:
            'All Fiverr packages include unlimited revisions during the build, and I offer ongoing maintenance covering plugin updates, backups, security hardening, and speed checks whenever your business grows.',
        },
        'faq-custom-code': {
          question: 'Do you also build custom-coded websites (without WordPress)?',
          answer:
            'Yes! Alongside WordPress & Elementor Pro, I build custom-coded websites and full-stack web applications using HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Firebase, and MongoDB—complete with clean GitHub source code and deployment.',
        },
      },
    },
    process: {
      kicker: 'HOW WE WORK TOGETHER',
      heading: 'From Idea to High-Speed Launch in 4 Clear Steps',
      subtitle:
        'A transparent, stress-free Fiverr & direct workflow designed for busy founders—with live staging previews and zero technical headaches.',
      deliverablesLabel: 'What You Receive',
      effortLabel: 'Your Effort',
      guaranteeLabel: 'Milestone Guarantee',
      startStepBtn: 'Start Project with Step 01',
      steps: {
        discovery: {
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
        staging: {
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
        optimization: {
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
        launch: {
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
      },
      guaranteesKicker: 'RISK-FREE CLIENT GUARANTEES',
      guarantees: {
        speed: {
          title: '95+ PageSpeed Target',
          detail: 'Clean DOM, WebP assets, and server caching tuned for fast mobile conversions.',
        },
        revisions: {
          title: 'Unlimited Revisions',
          detail: 'Refine spacing, typography, and sections during build until you are 100% happy.',
        },
        ownership: {
          title: 'Zero-Code Editing Guide',
          detail: 'Custom walkthrough included so you can update text, prices, and blogs anytime.',
        },
        support: {
          title: '14-Day Free Support',
          detail: 'Complimentary post-launch tweaks, plugin checks, and backup peace of mind.',
        },
      },
    },
    testimonials: {
      kicker: 'CLIENT TESTIMONIALS',
      heading: 'Trusted by International Clients on Fiverr',
      verifiedBadge: 'Verified 5.0 ★ Fiverr Freelancer',
      stats: [
        { label: 'Websites Delivered', context: 'Across business, SaaS & WooCommerce' },
        { label: 'Fiverr Client Rating', context: 'Verified international reviews' },
        { label: 'On-Time Delivery', context: 'Consistent milestone reliability' },
        { label: 'Countries Served', context: 'USA, UK, Canada, EU & Australia' },
      ],
    },
    contact: {
      kicker: 'CONTACT ME',
      heading: "Let's Build Your Conversion-Focused WordPress Website",
      subtitle:
        'Have a Figma design ready, need a WooCommerce store, or want to speed up an existing WordPress site? Reach out directly or order safely on Fiverr.',
      directEmail: 'Direct Email',
      copyEmail: 'Copy',
      copiedEmail: 'Copied!',
      phoneWhatsapp: 'Phone / WhatsApp',
      locationAvailability: 'Location & Availability',
      availabilityNote: 'Serving International Clients Worldwide · Replies within 1 hour',
      platformsSocials: 'Platforms & Social Profiles',
      whatsappBtn: 'WhatsApp',
      quickBriefLabel: 'Quick Brief Starter',
      quickBriefHint: 'Not sure what to write? Pick a starting template:',
      briefLabels: {
        'business-redesign': 'Business Redesign',
        'woocommerce-store': 'WooCommerce Store',
        'figma-to-wp': 'Figma to WordPress',
        'speed-fix': 'Speed Boost 95+',
      },
      yourName: 'Your Name',
      namePlaceholder: 'e.g. Alex Morgan',
      emailAddress: 'Email Address',
      emailPlaceholder: 'you@company.com',
      serviceNeeded: 'Service Needed',
      estimatedBudget: 'Estimated Budget',
      projectDetails: 'Project Details',
      messagePlaceholder: 'Tell me about your pages, Figma/reference links, and timeline...',
      sendMessageBtn: 'Send Project Message',
      receivedTitle: 'Project Inquiry Received',
      receivedBodyPrefix: 'Thank you,',
      receivedBodyMiddle: 'Your request for',
      receivedBodyEnd: 'is ready. Rakib will reply shortly to',
      continueFiverr: 'Continue on Fiverr',
      sendAnother: 'Send Another Message',
      budgetOptions: [
        '$25 – $75 (Landing Page)',
        '$80 – $150 (Business Website)',
        '$150 – $300 (WooCommerce / Custom)',
        '$300+ (Full Brand & Speed Suite)',
      ],
    },
    footer: {
      tagline: 'Rakib Hossain · RHportfolio',
      rights: 'All rights reserved.',
    },
  },
  bn: {
    nav: {
      home: 'হোম',
      about: 'আমার সম্পর্কে',
      service: 'সেবাসমূহ',
      skills: 'দক্ষতা',
      portfolio: 'পোর্টফোলিও',
      contact: 'যোগাযোগ',
    },
    hireOnFiverr: 'Fiverr-এ হায়ার করুন',
    visitFiverr: 'Fiverr প্রোফাইল দেখুন',
    backToTop: 'উপরে যান',
    backendAdminBtn: 'অ্যাডমিন প্যানেল',
    hero: {
      kicker: 'ওয়েবসাইট ডিজাইনার ও ফাইভার ফ্রিল্যান্সার',
      greetingPrefix: 'হ্যালো, আমি ',
      greetingName: 'রাকিব!',
      creativeWord: 'ক্রিয়েটিভ',
      roles: [
        'ওয়েবসাইট ডিজাইনার',
        'ওয়ার্ডপ্রেস ডেভেলপার',
        'কাস্টম কোড ডেভেলপার',
        'এলিমেন্টর এক্সপার্ট',
        'উ-কমার্স বিল্ডার',
      ],
      bio: 'আমি রাকিব। Elementor Pro ও ওয়ার্ডপ্রেস ওয়েবসাইটের পাশাপাশি আমি HTML, CSS, JavaScript, React, Next.js, Node.js এবং Firebase/MongoDB দিয়ে দ্রুতগতির কাস্টম কোডিং ওয়েবসাইট ও ওয়েব অ্যাপও তৈরি করি। আপনার ব্যবসার প্রসারে চলুন একসাথে কাজ করি!',
      hireCta: 'Fiverr-এ অর্ডার করুন',
      portfolioCta: 'পোর্টফোলিও দেখুন',
      estimateCta: 'বাজেট হিসাব করুন',
      proofStrip: [
        { value: '১২০+', label: 'ওয়েবসাইট সম্পন্ন' },
        { value: '৫.০ ★', label: 'ভেরিফায়েড Fiverr রেটিং' },
        { value: '৯৫+', label: 'PageSpeed মানদণ্ড' },
        { value: '< ১ ঘণ্টা', label: 'গড় রিপ্লাই সময়' },
      ],
    },
    about: {
      kicker: 'আমার সম্পর্কে',
      heading: 'ডিজাইন ও উদ্ভাবনের মাধ্যমে ব্র্যান্ডের গল্প তুলে ধরা',
      ambitionTitle: 'রাকিব হোসেন — আমার লক্ষ্য',
      paragraph1:
        'আমি রাকিব হোসেন, Elementor Pro দিয়ে আধুনিক ও কনভার্শন-ফোকাসড ওয়ার্ডপ্রেস ওয়েবসাইট ডিজাইনে দক্ষ। দেশি ও আন্তর্জাতিক ব্যবসার জন্য রেসপনসিভ, দ্রুতগতির এবং SEO-বান্ধব বিজনেস সাইট, ল্যান্ডিং পেজ, উ-কমার্স স্টোর এবং রেস্টুরেন্ট ওয়েবসাইট তৈরি করি।',
      paragraph2:
        'Stripe ও PayPal পেমেন্ট গেটওয়েসহ পূর্ণাঙ্গ WooCommerce স্টোর, Figma থেকে ওয়ার্ডপ্রেস কনভার্শন অথবা স্ক্র্যাচ থেকে React, Next.js ও Node.js দিয়ে কাস্টম কোডেড ওয়েবসাইট ও ফুল-স্ট্যাক ওয়েব অ্যাপ—সব ধরনের কাজই দ্রুত, ক্লিন ও সহজে পরিচালনাযোগ্যভাবে তৈরি করি।',
      yearsLabel: 'অভিজ্ঞতা',
      websitesLabel: 'সম্পন্ন ওয়েবসাইট',
      ratingLabel: 'Fiverr রেটিং',
      startProject: 'প্রজেক্ট শুরু করুন',
      downloadCv: 'সিভি ডাউনলোড (PDF)',
      fiverrProfile: 'Fiverr প্রোফাইল',
      previewKicker: 'রেসপনসিভ ডিজাইন',
      previewTitle: 'Elementor Pro লাইভ স্ক্রিন প্রিভিউ',
      viewportLabels: {
        desktop: 'ডেক্সটপ',
        tablet: 'ট্যাবলেট',
        mobile: 'মোবাইল',
      },
      viewportWidthLabels: {
        desktop: '1440px · ডেক্সটপ ভিউ',
        tablet: '768px · ট্যাবলেট ভিউ',
        mobile: '390px · মোবাইল ভিউ',
      },
      speedBadge: '৯৭ পেজস্পিড',
      techSummary: 'ওয়ার্ডপ্রেস · Elementor Pro · WooCommerce · React · Next.js · Node.js',
    },
    services: {
      kicker: 'আমার সেবাসমূহ',
      heading: 'নিখুঁত ও মানসম্মত ওয়েব ডিজাইন: আপনার স্বপ্ন, আমার দক্ষতা',
      offerTitle: 'আমি যে সেবাসমূহ প্রদান করি :',
      offerSubtitle: 'কোটেশন পেতে বা প্যাকেজ দেখতে নিচের যেকোনো সেবা নির্বাচন করুন।',
      countLabel: '৯টি ওয়ার্ডপ্রেস ও কাস্টম কোডিং সেবা',
      requestQuote: 'কোটেশন চান',
      packagesKicker: 'সার্ভিস প্যাকেজ ও মূল্য তালিকা',
      packagesHeading: 'বেসিক, স্ট্যান্ডার্ড ও প্রিমিয়াম ওয়েবসাইট প্যাকেজ',
      packagesSubtitle:
        'স্বচ্ছ মূল্য, ডেলিভারি সময় এবং সব ফিচার পাশাপাশি তুলনা করতে নিচের সার্ভিস ক্যাটাগরি নির্বাচন করুন।',
      starterLabel: 'শুরুর প্যাকেজ',
      essentialBadge: 'সাশ্রয়ী',
      mostPopular: 'সবচেয়ে জনপ্রিয়',
      recommendedBadge: 'সেরা ভ্যালু',
      fullScaleLabel: 'ফুল-স্কেল',
      allInOneBadge: 'অল-ইন-ওয়ান',
      perProject: '/ প্রজেক্ট',
      includedLabel: 'যা যা অন্তর্ভুক্ত থাকছে',
      chooseTierPrefix: 'বেছে নিন',
      orderFiverrShort: 'Fiverr-এ অর্ডার করুন',
      packageAssurance:
        'প্রতিটি প্যাকেজেই মোবাইল রেসপনসিভ ডিজাইন, ক্লিন Elementor/কোড কাঠামো এবং ডেলিভারি-পরবর্তী সাপোর্ট থাকছে।',
      openEstimatorLink: 'কাস্টম পেজ হিসাব করতে চান? বাজেট ক্যালকুলেটর দেখুন',
      packageTracks: {
        'gig-responsive-wp': 'ওয়ার্ডপ্রেস ওয়েবসাইট',
        'gig-ecommerce': 'WooCommerce স্টোর',
        'gig-landing-page': 'ল্যান্ডিং পেজ',
        'gig-restaurant': 'রেস্টুরেন্ট সাইট',
        'gig-custom-coding': 'কাস্টম কোডিং (React/Next)',
      },
      items: {
        'custom-wp': {
          title: 'কাস্টম ওয়ার্ডপ্রেস ওয়েবসাইট ডিজাইন',
          description:
            'আপনার ব্র্যান্ডের উপযোগী আধুনিক ওয়ার্ডপ্রেস ওয়েবসাইট অথবা Figma, XD ও PSD থেকে পিক্সেল-পারফেক্ট রূপান্তর।',
          deliverableHint: 'নিখুঁত রেসপনসিভ লেআউট',
        },
        'elementor-design': {
          title: 'Elementor ওয়েবসাইট ডিজাইন',
          description:
            'Elementor Pro-এর মাধ্যমে মডুলার টেমপ্লেট, কাস্টম হেডার এবং সহজে এডিটযোগ্য ডাইনামিক পেজ ডিজাইন।',
          deliverableHint: 'কোড ছাড়াই সহজ এডিটিং',
        },
        'business-dev': {
          title: 'বিজনেস ওয়েবসাইট ডেভেলপমেন্ট',
          description:
            'কর্পোরেট ও এজেন্সি ব্যবসার জন্য লিড-জেনারেশন, ক্লিয়ার সার্ভিস পেজ এবং লোকাল SEO-সমৃদ্ধ ওয়েবসাইট।',
          deliverableHint: 'লিড ফর্ম ও CRM প্রস্তুত',
        },
        woocommerce: {
          title: 'WooCommerce ই-কমার্স ওয়েবসাইট',
          description:
            'প্রোডাক্ট ভ্যারিয়েশন, Stripe/PayPal পেমেন্ট, মাল্টি-ভেন্ডর সুবিধা এবং দ্রুত চেকআউটসহ পূর্ণাঙ্গ অনলাইন স্টোর।',
          deliverableHint: 'বিক্রয়-উপযোগী স্টোরফ্রন্ট',
        },
        'landing-page': {
          title: 'ল্যান্ডিং পেজ ডিজাইন',
          description:
            'অ্যাড ক্যাম্পেইন, SaaS লঞ্চ ও প্রোডাক্ট বিক্রয়ের জন্য হাই-কনভার্টিং সিঙ্গেল-পেজ ল্যান্ডিং পেজ।',
          deliverableHint: 'মাত্র ৩ দিনে দ্রুত ডেলিভারি',
        },
        redesign: {
          title: 'রেসপনসিভ ওয়েবসাইট রিডিজাইন',
          description:
            'পুরনো ওয়ার্ডপ্রেস সাইটকে SEO র‍্যাংকিং অক্ষুণ্ন রেখে আধুনিক মোবাইল-ফার্স্ট ডিজাইনে রূপান্তর।',
          deliverableHint: 'সব ডিভাইসে নিখুঁত প্রদর্শন',
        },
        'speed-opt': {
          title: 'ওয়ার্ডপ্রেস স্পিড অপ্টিমাইজেশন',
          description:
            'ইমেজ কমপ্রেশন, ক্যাশিং ও ডাটাবেস ক্লিনআপের মাধ্যমে ৯০+ PageSpeed স্কোর ও দ্রুত লোডিং নিশ্চিত করা।',
          deliverableHint: '২ সেকেন্ডের কম লোডিং',
        },
        maintenance: {
          title: 'ওয়েবসাইট মেইনটেন্যান্স ও সাপোর্ট',
          description:
            'নিয়মিত ব্যাকআপ, প্লাগইন আপডেট, সিকিউরিটি হার্ডেনিং এবং চলমান Elementor টেকনিক্যাল সাপোর্ট।',
          deliverableHint: 'নিরাপত্তা ও নিশ্চিন্ত পরিচালনা',
        },
        'custom-code-web': {
          title: 'কাস্টম কোডিং ওয়েবসাইট ডেভেলপমেন্ট',
          description:
            'HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Firebase ও MongoDB দিয়ে স্ক্র্যাচ থেকে দ্রুতগতির কাস্টম ওয়েবসাইট ও ফুল-স্ট্যাক ওয়েব অ্যাপ তৈরি।',
          deliverableHint: 'ক্লিন সোর্স কোড ও ডিপ্লয়মেন্ট',
        },
      },
    },
    skills: {
      kicker: 'আমার দক্ষতা',
      heading: 'ডিজাইন ও সৃজনশীলতায় অনন্য ওয়েব অভিজ্ঞতা',
      experienceTab: 'অভিজ্ঞতা',
      educationTab: 'শিক্ষাগত যোগ্যতা',
      readMore: 'আরও দেখুন',
      showLess: 'সংক্ষিপ্ত করুন',
      performance: 'দক্ষতার হার',
      pillarsKicker: 'বিশেষত্বসমূহ',
      pillarsTitle: 'কাজের অভিজ্ঞতার মূল ক্ষেত্র',
      downloadFullCv: 'সম্পূর্ণ সিভি ডাউনলোড (PDF)',
      downloadCompleteCv: 'সম্পূর্ণ সিভি ডাউনলোড করুন (PDF)',
      cards: {
        'skills-professional': {
          kicker: 'পেশাদার দক্ষতা',
          title: 'ওয়ার্ডপ্রেস ডিজাইনার ও এলিমেন্টর এক্সপার্ট',
        },
        'wp-work-includes': {
          kicker: 'আমার ওয়ার্ডপ্রেস কাজের পরিধি;',
          title: 'সম্পূর্ণ ডেলিভারি ও CMS ওয়ার্কফ্লো',
        },
        'wp-technical-stack': {
          kicker: 'টেকনিক্যাল ও অপ্টিমাইজেশন;',
          title: 'পারফরম্যান্স, সিকিউরিটি ও গ্রোথ',
        },
        'coding-tech-stack': {
          kicker: 'কোডিং ওয়েবসাইট টেকনোলজি;',
          title: 'ফ্রন্টএন্ড, ফুল-স্ট্যাক ও কাস্টম কোড আর্কিটেকচার',
        },
      },
      codingSection: {
        kicker: 'কোডিং ওয়েবসাইট স্ট্যাক',
        heading: 'আধুনিক কোডিং ও ফুল-স্ট্যাক টেকনোলজি',
        subtitle: 'ওয়ার্ডপ্রেসের পাশাপাশি React, Next.js, TypeScript, PHP, Node.js, MongoDB ও ক্লাউড ডাটাবেস দিয়ে কাস্টম কোডিং ওয়েবসাইট তৈরি।',
        marqueeKicker: 'ওয়েব ডিজাইন ও ফুল-স্ট্যাক টুলস',
        marqueeHint: 'থামাতে মাউস রাখুন',
        allFilter: 'সব টেকনোলজি',
        frontendFilter: 'ফ্রন্টএন্ড',
        backendFilter: 'ব্যাকএন্ড ও ডাটাবেস',
        cmsFilter: 'CMS ও টুলিং',
      },
      pillars: {
        'wp-mastery': {
          title: 'ওয়ার্ডপ্রেস মাস্টারি',
          highlight: 'সম্পূর্ণ CMS ইঞ্জিনিয়ারিং',
          description:
            'হোস্টিং ও ওয়ার্ডপ্রেস ইনস্টলেশন, ডোমেইন মাইগ্রেশন, কাস্টম থিম ও প্লাগইন কনফিগারেশন, স্পিড অপ্টিমাইজেশন এবং সিকিউরিটি হার্ডেনিং।',
        },
        'ecommerce-powerhouse': {
          title: 'ই-কমার্স ও WooCommerce',
          highlight: 'অনলাইন স্টোর ও পেমেন্ট রেডি',
          description:
            'Stripe ও PayPal পেমেন্ট, প্রোডাক্ট ভ্যারিয়েশন, সাবস্ক্রিপশন এবং অনলাইন বুকিংসহ আধুনিক WooCommerce স্টোর।',
        },
        'elementor-pro': {
          title: 'Elementor Pro',
          highlight: 'সহজ ক্লায়েন্ট এডিটিং',
          description:
            'ড্র্যাগ-অ্যান্ড-ড্রপ রেসপনসিভ ডিজাইন সিস্টেম—যাতে ক্লায়েন্ট নিজেই কোডিং ছাড়াই টেক্সট ও ছবি পরিবর্তন করতে পারেন।',
        },
        'seo-optimization': {
          title: 'SEO অপ্টিমাইজেশন',
          highlight: 'সার্চ-বান্ধব কাঠামো',
          description:
            'Yoast SEO ও RankMath সেটআপ, স্কিমা মার্কআপ এবং ক্লিন হেডিং হায়ারার্কির মাধ্যমে অর্গানিক ভিজিটর বৃদ্ধি।',
        },
        'multi-platform': {
          title: 'মাল্টি-প্ল্যাটফর্ম দক্ষতা',
          highlight: 'Canva ও Mailchimp ইন্টিগ্রেশন',
          description:
            'ওয়ার্ডপ্রেসের পাশাপাশি Mailchimp ইমেইল অটোমেশন ও Canva ব্র্যান্ড অ্যাসেট ডিজাইনে বাস্তব অভিজ্ঞতা।',
        },
      },
      education: {
        ssc: {
          title: 'মাধ্যমিক স্কুল সার্টিফিকেট (S.S.C)',
          period: '২০১৬–২০১৭ (পরীক্ষার সাল: ২০১৮)',
          details: [
            'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, ঢাকা, বাংলাদেশ',
            'সিরিয়াল নং: DBSC 8267811 · DBCSC 18340783',
            'রেজিস্ট্রেশন নং: 1510616756/2016-2017',
            'পরীক্ষার বছর: ২০১৮',
          ],
        },
        hsc: {
          title: 'উচ্চ মাধ্যমিক সার্টিফিকেট (H.S.C)',
          period: '২০১৮–২০১৯ (পাশের সাল: ২০২০)',
          details: [
            'প্রতিষ্ঠান: কুর্মিটোলা হাই স্কুল অ্যান্ড কলেজ',
            'বিভাগ: ব্যবসায় শিক্ষা · বোর্ড: ঢাকা',
            'রোল নং: 723492 · রেজিস্ট্রেশন নং: 1510616756/2018-2019',
            'পাশের বছর: ২০২০',
          ],
        },
      },
    },
    portfolio: {
      kicker: 'সাম্প্রতিক পোর্টফোলিও',
      heading: 'আকর্ষণীয় ও কার্যকর পোর্টফোলিও প্রজেক্টসমূহ',
      categories: {
        All: 'সব',
        Business: 'বিজনেস',
        WooCommerce: 'উ-কমার্স',
        Restaurant: 'রেস্টুরেন্ট',
        'Real Estate': 'রিয়েল এস্টেট',
        'Landing Page': 'ল্যান্ডিং পেজ',
      },
      introHello: 'হ্যালো, ',
      introName: 'রাকিব হোসেন',
      introSubPrefix: 'একজন দক্ষ ',
      introSubHighlight: 'ফ্রিল্যান্সার',
      introSubSuffix: ' যিনি কাজ করেন',
      platforms: ['Fiverr', 'ওয়ার্ডপ্রেস', 'Elementor Pro', 'WooCommerce'],
      packagesKicker: 'FIVERR প্যাকেজসমূহ',
      packagesHeading: 'জনপ্রিয় Fiverr গিগ ও সাশ্রয়ী প্যাকেজ',
      packagesSubtitle:
        'যেকোনো গিগ ব্যানার বড় করে দেখতে ক্লিক করুন অথবা নিচে Basic, Standard ও Premium প্যাকেজ তুলনা করুন।',
      tierLabels: {
        basic: 'বেসিক',
        standard: 'স্ট্যান্ডার্ড',
        premium: 'প্রিমিয়াম',
      },
      revisionsLabel: 'আনলিমিটেড রিভিশন',
      whatsIncluded: 'যা যা থাকছে :',
      tapHere: 'বিস্তারিত দেখুন',
      close: 'বন্ধ করুন',
      fiverrGigBtn: 'Fiverr গিগ দেখুন',
      askPackage: 'এই প্যাকেজ সম্পর্কে প্রশ্ন করুন',
      enlargeLabel: 'গিগ ব্যানার বড় করে দেখুন',
      modal: {
        overview: 'প্রজেক্ট বিবরণ',
        outcomes: 'মূল ফলাফল ও ডেলিভারেবলস',
        measuredSpeed: 'লোডিং স্পিড',
        techStack: 'ব্যবহৃত প্রযুক্তি',
        requestSimilar: 'অনুরূপ ওয়েবসাইট চান',
        orderFiverr: 'Fiverr-এ অর্ডার করুন',
        closeDetails: 'প্রজেক্ট বিবরণ বন্ধ করুন',
        impactHeading: 'ক্লায়েন্টের বাস্তব ফলাফল',
        beforeLabel: 'আগে',
        afterLabel: 'রাকিবের কাজের পর',
      },
    },
    estimator: {
      kicker: 'প্রজেক্ট ক্যালকুলেটর',
      heading: 'ইন্টারেক্টিভ ওয়ার্ডপ্রেস প্রজেক্ট ও বাজেট এস্টিমেটর',
      subtitle:
        'আপনার ওয়েবসাইটের ধরন, পেজ সংখ্যা ও প্রয়োজনীয় ফিচার নির্বাচন করে তাৎক্ষণিক সম্ভাব্য বাজেট ও সময় জানুন এবং এক ক্লিকে কন্টাক্ট ফর্মে পাঠান।',
      step1: '১. ওয়েবসাইটের ধরন নির্বাচন করুন',
      step2: '২. মোট কতটি পেজ প্রয়োজন',
      step3: '৩. অতিরিক্ত ফিচার ও ইন্টিগ্রেশন',
      fromPrefix: 'শুরু',
      pageSingular: 'পেজ',
      pagePlural: 'পেজ',
      estimatedInvestment: 'সম্ভাব্য বাজেট',
      basePackage: 'মূল প্যাকেজ',
      additionalPages: 'অতিরিক্ত পেজ',
      selectedAddons: 'নির্বাচিত অ্যাড-অন',
      includedPowerUps: 'সংযুক্ত ফিচারসমূহ',
      turnaroundTime: 'সম্ভাব্য ডেলিভারি সময়',
      applyBtn: 'এই হিসাব কন্টাক্ট ফর্মে ব্যবহার করুন',
      customOfferBtn: 'Fiverr-এ কাস্টম অফার চান',
      siteOptions: {
        landing: {
          label: 'ল্যান্ডিং পেজ',
          summary: 'Elementor Pro-তে হাই-কনভার্টিং সেলস বা SaaS ফানেল',
        },
        business: {
          label: 'বিজনেস ওয়েবসাইট',
          summary: 'কর্পোরেট সাইট, ব্লগ, কন্টাক্ট ফর্ম ও লোকাল SEO',
        },
        woocommerce: {
          label: 'WooCommerce স্টোর',
          summary: 'কার্ট, চেকআউট ও প্রোডাক্ট ক্যাটালগসহ সম্পূর্ণ অনলাইন শপ',
        },
        restaurant: {
          label: 'রেস্টুরেন্ট ও বুকিং',
          summary: 'ডিজিটাল মেনু, টেবিল বুকিং ও অনলাইন ফুড অর্ডারিং',
        },
      },
      addons: {
        'figma-to-wp': {
          label: 'Figma / PSD থেকে ওয়ার্ডপ্রেস',
          description: 'আপনার ডিজাইন ফাইল থেকে পিক্সেল-পারফেক্ট সাইট',
        },
        'payment-gateway': {
          label: 'Stripe ও PayPal সেটআপ',
          description: 'লাইভ চেকআউট, ট্যাক্স ও শিপিং নিয়ম কনফিগারেশন',
        },
        'speed-boost': {
          label: '৯৫+ স্পিড অপ্টিমাইজেশন',
          description: 'WebP ইমেজ, ক্যাশিং ও Core Web Vitals উন্নয়ন',
        },
        multilingual: {
          label: 'মাল্টি-ল্যাঙ্গুয়েজ (WPML)',
          description: 'একাধিক ভাষা পরিবর্তনের সুবিধা ও স্ট্রাকচার',
        },
        'yoast-seo': {
          label: 'অন-পেজ SEO সেটআপ',
          description: 'Yoast / RankMath স্কিমা, সাইটম্যাপ ও মেটা ট্যাগ',
        },
        mailchimp: {
          label: 'Mailchimp ও পপ-আপ',
          description: 'লিড ক্যাপচার ফর্ম ও ইমেইল অটোমেশন',
        },
      },
      speedKicker: 'স্পিড বেঞ্চমার্ক',
      speedHeading: 'অপ্টিমাইজেশনের আগে বনাম পরে',
      speedBeforeTab: 'আগে (৪২)',
      speedAfterTab: 'রাকিবের পর (৯৭)',
      speedMetrics: [
        {
          label: 'Google PageSpeed স্কোর (মোবাইল)',
          note: 'অপ্রয়োজনীয় স্ক্রিপ্ট ও CSS রিমুভ করা হয়েছে',
        },
        {
          label: 'Largest Contentful Paint (LCP)',
          note: 'হিরো প্রিলোডিং ও সার্ভার পেজ ক্যাশিং যুক্ত করা হয়েছে',
        },
        {
          label: 'মোট পেজ সাইজ (Payload)',
          note: 'WebP ইমেজ কমপ্রেশন ও ফন্ট অপ্টিমাইজেশন',
        },
        {
          label: 'GTmetrix গ্রেড ও TTFB',
          note: 'ডাটাবেস ক্লিনআপ ও হালকা Elementor স্ট্রাকচার',
        },
      ],
      faqKicker: 'সাধারণ প্রশ্নোত্তর',
      faqHeading: 'সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)',
      faqs: {
        'faq-edit': {
          question: 'ওয়েবসাইট তৈরি শেষে আমি কি নিজেই লেখা, ছবি ও প্রোডাক্ট পরিবর্তন করতে পারব?',
          answer:
            'হ্যাঁ! প্রতিটি সাইট সহজ Elementor Pro টেমপ্লেট ও ওয়ার্ডপ্রেস কন্ট্রোলে তৈরি করা হয় এবং ডেলিভারির পর কীভাবে কনটেন্ট আপডেট করবেন তা আমি বুঝিয়ে দিই।',
        },
        'faq-start': {
          question: 'ওয়েবসাইটের কাজ শুরু করতে আপনার কী কী তথ্য প্রয়োজন?',
          answer:
            'আপনার ডোমেইন ও ওয়ার্ডপ্রেস হোস্টিং/cPanel অ্যাক্সেস, লোগো, ব্র্যান্ড কালার, পেজের টেক্সট বা রেফারেন্স সাইট—এবং Figma/PSD ফাইল থাকলে সেটি দিলেই কাজ শুরু করা যাবে।',
        },
        'faq-figma': {
          question: 'আপনি কি Figma, PSD বা XD ডিজাইন থেকে রেসপনসিভ ওয়ার্ডপ্রেস সাইট বানান?',
          answer:
            'জ্বি, Figma, PSD ও যেকোনো রেফারেন্স ডিজাইন থেকে ডেস্কটপ, ট্যাবলেট ও মোবাইল—সব ডিভাইসের জন্য নিখুঁত Elementor Pro ওয়েবসাইট তৈরি করা আমার অন্যতম প্রধান কাজ।',
        },
        'faq-support': {
          question: 'কাজ শেষে রিভিশন ও ওয়েবসাইট মেইনটেন্যান্স সাপোর্ট কি পাওয়া যাবে?',
          answer:
            'আমার প্রতিটি Fiverr প্যাকেজে কাজ চলাকালীন আনলিমিটেড রিভিশন থাকে এবং ডেলিভারির পরও প্লাগইন আপডেট, ব্যাকআপ ও স্পিড অপ্টিমাইজেশন সাপোর্ট পাবেন।',
        },
        'faq-custom-code': {
          question: 'আপনি কি ওয়ার্ডপ্রেস ছাড়া কাস্টম কোডিং ওয়েবসাইটও তৈরি করেন?',
          answer:
            'জ্বি! ওয়ার্ডপ্রেস ও Elementor Pro-এর পাশাপাশি আমি HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Firebase ও MongoDB দিয়ে সম্পূর্ণ কাস্টম কোডেড ওয়েবসাইট ও ফুল-স্ট্যাক ওয়েব অ্যাপ তৈরি করি—ক্লিন GitHub সোর্স কোড ও লাইভ ডিপ্লয়মেন্টসহ।',
        },
      },
    },
    process: {
      kicker: 'কাজের প্রক্রিয়া',
      heading: 'আইডিয়া থেকে দ্রুতগতির লাইভ সাইট — ৪টি সহজ ধাপে',
      subtitle:
        'ব্যস্ত ক্লায়েন্টদের জন্য স্বচ্ছ ও ঝামেলামুক্ত কাজের ধারা—লাইভ স্টেজিং প্রিভিউ এবং পূর্ণ গ্যারান্টিসহ।',
      deliverablesLabel: 'আপনি যা পাচ্ছেন',
      effortLabel: 'আপনার কাজ',
      guaranteeLabel: 'মাইলস্টোন গ্যারান্টি',
      startStepBtn: 'প্রথম ধাপ দিয়ে শুরু করুন',
      steps: {
        discovery: {
          title: 'রিসার্চ ও স্পষ্ট পরিকল্পনা',
          timing: 'দিন ১ · ৩০ মিনিটের সমন্বয়',
          summary:
            'আপনার ব্যবসার লক্ষ্য, রেফারেন্স সাইট অথবা Figma/PSD ফাইল শেয়ার করুন। কাজ শুরুর আগেই পুরো পেজ স্ট্রাকচার, প্লাগইন লিস্ট ও ডেলিভারি সময় চূড়ান্ত করা হবে।',
          deliverables: [
            'পেজ স্ট্রাকচার ও সেকশন ওয়্যারফ্রেম পরিকল্পনা',
            'হালকা থিম ও প্রয়োজনীয় প্লাগইন নির্বাচন',
            'নির্দিষ্ট বাজেট ও Fiverr মাইলস্টোন শিডিউল',
          ],
          clientEffort: 'শুধু আপনার লোগো, টেক্সট বা রেফারেন্স লিংক দিন',
          milestonePromise: 'কোনো লুকানো চার্জ বা অতিরিক্ত ফি নেই',
        },
        staging: {
          title: 'স্টেজিং বিল্ড ও লাইভ প্রিভিউ',
          timing: 'দিন ২–৪ · সরাসরি পর্যালোচনা',
          summary:
            'একটি প্রাইভেট স্টেজিং লিংকে Elementor Pro দিয়ে সাইট তৈরি করা হয়—যাতে আপনি প্রতিটি পেজ, ফর্ম ও মোবাইল ভিউ নিজে টেস্ট করে মতামত দিতে পারেন।',
          deliverables: [
            'ডেক্সটপ, ট্যাবলেট ও মোবাইলের নিখুঁত লেআউট',
            'কাস্টম Elementor Pro হেডার, ফুটার ও ব্র্যান্ড স্টাইল',
            'রিভিউয়ের জন্য লাইভ স্টেজিং লিংক ও আনলিমিটেড সংশোধন',
          ],
          clientEffort: 'লাইভ লিংক দেখে আপনার মতামত জানান',
          milestonePromise: 'আপনার পছন্দ না হওয়া পর্যন্ত আনলিমিটেড রিভিশন',
        },
        optimization: {
          title: 'স্পিড, SEO ও চেকআউট টেস্ট',
          timing: 'দিন ৪–৫ · টেকনিক্যাল নিখুঁতকরণ',
          summary:
            'সব ছবি WebP-তে কমপ্রেস, ক্যাশিং ও RankMath/Yoast SEO কনফিগার এবং পেমেন্ট গেটওয়ে ও লিড ফর্ম পূর্ণাঙ্গভাবে যাচাই করা হয়।',
          deliverables: [
            '৯৫+ Google PageSpeed ও Core Web Vitals অপ্টিমাইজেশন',
            'Yoast / RankMath মেটা ট্যাগ, সাইটম্যাপ ও OpenGraph সেটআপ',
            'Stripe/PayPal চেকআউট ও স্প্যাম-সুরক্ষিত কন্টাক্ট ফর্ম টেস্ট',
          ],
          clientEffort: 'কোনো টেকনিক্যাল ঝামেলা নেই—সবকিছু টেস্ট করে ডেলিভারি',
          milestonePromise: '২ সেকেন্ডের কম লোডিং স্পিড রিপোর্ট সংযুক্ত',
        },
        launch: {
          title: 'জিরো-ডাউনটাইম লঞ্চ ও গাইড',
          timing: 'লঞ্চের দিন · হ্যান্ডওভার',
          summary:
            'SSL ও অটোমেটিক ব্যাকআপসহ আপনার মূল ডোমেইনে সাইট ট্রান্সফার এবং কোড ছাড়াই নিজে এডিট করার জন্য ভিডিও গাইড দেওয়া হয়।',
          deliverables: [
            'কোনো ডাউনটাইম ছাড়াই লাইভ ডোমেইনে সাইট মাইগ্রেশন',
            'Elementor Pro-তে নিজে এডিট করার কাস্টম ভিডিও গাইড',
            'ডেলিভারির পর ১৪ দিন বিনামূল্যে টেকনিক্যাল সাপোর্ট',
          ],
          clientEffort: 'লাইভ সাইট অনুমোদন ও ১০০% অ্যাডমিন মালিকানা বুঝে নেওয়া',
          milestonePromise: '১০০% মালিকানা ও ১৪ দিনের ফ্রি পোস্ট-লঞ্চ সাপোর্ট',
        },
      },
      guaranteesKicker: 'ঝুঁকিমুক্ত ক্লায়েন্ট গ্যারান্টি',
      guarantees: {
        speed: {
          title: '৯৫+ PageSpeed লক্ষ্যমাত্রা',
          detail: 'ক্লিন কোড, WebP ইমেজ ও ক্যাশিং—দ্রুত মোবাইল লোডিং ও বেশি কনভার্শনের জন্য।',
        },
        revisions: {
          title: 'আনলিমিটেড রিভিশন',
          detail: 'ডিজাইনের স্পেসিং, কালার ও সেকশন আপনার ১০০% পছন্দ না হওয়া পর্যন্ত সংশোধন।',
        },
        ownership: {
          title: 'সহজ এডিটিং ভিডিও গাইড',
          detail: 'কোডিং ছাড়াই নিজেই লেখা, ছবি ও দাম পরিবর্তন করার কাস্টম গাইডলাইন।',
        },
        support: {
          title: '১৪ দিন ফ্রি সাপোর্ট',
          detail: 'সাইট লাইভ হওয়ার পরও প্লাগইন চেক, ব্যাকআপ ও ছোটখাটো পরিবর্তনে ফ্রি সহায়তা।',
        },
      },
    },
    testimonials: {
      kicker: 'ক্লায়েন্ট রিভিউ',
      heading: 'আন্তর্জাতিক Fiverr ক্লায়েন্টদের আস্থা ও প্রশংসা',
      verifiedBadge: 'ভেরিফায়েড ৫.০ ★ Fiverr ফ্রিল্যান্সার',
      stats: [
        { label: 'ওয়েবসাইট ডেলিভারি', context: 'বিজনেস, SaaS ও WooCommerce' },
        { label: 'Fiverr ক্লায়েন্ট রেটিং', context: 'ভেরিফায়েড আন্তর্জাতিক রিভিউ' },
        { label: 'সময়মতো ডেলিভারি', context: 'নির্ভরযোগ্য মাইলস্টোন সম্পন্ন' },
        { label: 'দেশের ক্লায়েন্ট', context: 'যুক্তরাষ্ট্র, যুক্তরাজ্য, কানাডা, ইইউ ও অস্ট্রেলিয়া' },
      ],
    },
    contact: {
      kicker: 'যোগাযোগ করুন',
      heading: 'আপনার ব্যবসার জন্য কনভার্শন-ফোকাসড ওয়ার্ডপ্রেস ওয়েবসাইট তৈরি করুন',
      subtitle:
        'Figma ডিজাইন প্রস্তুত থাকলে, WooCommerce স্টোর প্রয়োজন হলে বা সাইটের স্পিড বাড়াতে চাইলে সরাসরি মেসেজ করুন অথবা Fiverr-এ অর্ডার করুন।',
      directEmail: 'সরাসরি ইমেইল',
      copyEmail: 'কপি',
      copiedEmail: 'কপি হয়েছে!',
      phoneWhatsapp: 'ফোন / হোয়াটসঅ্যাপ',
      locationAvailability: 'ঠিকানা ও সময়',
      availabilityNote: 'বিশ্বব্যাপী ক্লায়েন্টদের সেবা · সাধারণত ১ ঘণ্টার মধ্যে উত্তর দিই',
      platformsSocials: 'প্ল্যাটফর্ম ও সোশ্যাল প্রোফাইল',
      whatsappBtn: 'WhatsApp',
      quickBriefLabel: 'দ্রুত ব্রিফ টেমপ্লেট',
      quickBriefHint: 'কী লিখবেন বুঝতে না পারলে এক ক্লিকে টেমপ্লেট বেছে নিন:',
      briefLabels: {
        'business-redesign': 'বিজনেস রিডিজাইন',
        'woocommerce-store': 'WooCommerce স্টোর',
        'figma-to-wp': 'Figma থেকে WP',
        'speed-fix': 'স্পিড বুস্ট ৯৫+',
      },
      yourName: 'আপনার নাম',
      namePlaceholder: 'যেমন: Alex Morgan / তানভীর আহমেদ',
      emailAddress: 'ইমেইল ঠিকানা',
      emailPlaceholder: 'you@company.com',
      serviceNeeded: 'প্রয়োজনীয় সেবা',
      estimatedBudget: 'সম্ভাব্য বাজেট',
      projectDetails: 'প্রজেক্টের বিস্তারিত',
      messagePlaceholder: 'আপনার পেজ সংখ্যা, রেফারেন্স লিংক এবং সময়সীমা সম্পর্কে লিখুন...',
      sendMessageBtn: 'মেসেজ পাঠান',
      receivedTitle: 'আপনার বার্তা গৃহীত হয়েছে',
      receivedBodyPrefix: 'ধন্যবাদ,',
      receivedBodyMiddle: 'আপনার অনুরোধকৃত সেবা',
      receivedBodyEnd: 'সম্পর্কে রাকিব শীঘ্রই ইমেইলে যোগাযোগ করবেন:',
      continueFiverr: 'Fiverr-এ অর্ডার সম্পন্ন করুন',
      sendAnother: 'আরেকটি মেসেজ পাঠান',
      budgetOptions: [
        '$25 – $75 (ল্যান্ডিং পেজ)',
        '$80 – $150 (বিজনেস ওয়েবসাইট)',
        '$150 – $300 (WooCommerce / কাস্টম)',
        '$300+ (সম্পূর্ণ ব্র্যান্ড ও স্পিড স্যুট)',
      ],
    },
    footer: {
      tagline: 'রাকিব হোসেন · RHportfolio',
      rights: 'সর্বস্বত্ব সংরক্ষিত।',
    },
  },
};
