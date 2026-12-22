import {
  ABOUT_PORTRAIT_URL,
  ACHIEVEMENTS,
  AchievementStat,
  BEHANCE_PROFILE_URL,
  CODING_TECH_STACK,
  CONTACT_INFO,
  CV_PDF_URL,
  ClientReview,
  CodingTechCategory,
  CodingTechItem,
  EXPERIENCE_CARDS,
  FACEBOOK_PROFILE_URL,
  FIVERR_GIGS,
  FIVERR_PROFILE_URL,
  FIVERR_REVIEWS,
  FiverrGig,
  INSTAGRAM_PROFILE_URL,
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  SERVICES_LIST,
  ServiceItem,
  SkillCard,
  WORK_PILLARS,
  WorkPillar,
} from '../data/portfolioData';
import { TRANSLATIONS } from '../data/translations';

export const OWNER_ADMIN_EMAIL = 'ff01611165083@gmail.com';

export interface EditableHero {
  kicker: string;
  greetingPrefix: string;
  greetingName: string;
  creativeWord: string;
  roles: string[];
  bio: string;
  portraitUrl: string;
  hireCta: string;
  portfolioCta: string;
  estimateCta: string;
  fiverrUrl: string;
}

export interface EditableAbout {
  heading: string;
  ambitionTitle: string;
  paragraph1: string;
  paragraph2: string;
  yearsBadge: string;
  websitesBadge: string;
  ratingBadge: string;
  cvUrl: string;
}

export interface SocialLinkItem {
  label: string;
  href: string;
}

export interface EditableContactInfo {
  fullName: string;
  brandName: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappUrl: string;
  address: string;
  availabilityNote: string;
  socials: SocialLinkItem[];
}

export interface EditableSeo {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  siteName: string;
  canonicalUrl: string;
  robots: string;
  schemaServiceType: string;
}

export interface PortfolioCmsConfig {
  hero: EditableHero;
  about: EditableAbout;
  contactInfo: EditableContactInfo;
  seo: EditableSeo;
  services: ServiceItem[];
  skillCards: SkillCard[];
  codingTechnologies: CodingTechItem[];
  workPillars: WorkPillar[];
  projects: PortfolioProject[];
  fiverrGigs: FiverrGig[];
  achievements: AchievementStat[];
  reviews: ClientReview[];
}

export type InquiryStatus = 'new' | 'reviewed' | 'archived';

export interface ClientInquiryRecord {
  id: string;
  name: string;
  email: string;
  serviceTitle: string;
  budget: string;
  message: string;
  status: InquiryStatus;
  createdAtLabel: string;
}

export function isSafeUrl(url: string, allowRelative = true): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return false;
  }
  if (allowRelative && trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  );
}

export function sanitizeUrl(url: string, fallback: string): string {
  const trimmed = url.trim().slice(0, 500);
  return isSafeUrl(trimmed, true) ? trimmed : fallback;
}

export function normalizePortfolioImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    trimmed.startsWith('//')
  ) {
    return '';
  }

  // Keep valid relative app paths (e.g. /assets/..., /src/assets/..., /api/uploads/...)
  if (trimmed.startsWith('/')) {
    return trimmed.slice(0, 500);
  }

  // Auto-prepend https:// for bare domain/path links like i.imgur.com/demo.png
  let candidate = trimmed;
  if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
    if (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}\/\S+/i.test(trimmed)) {
      candidate = `https://${trimmed}`;
    } else {
      return '';
    }
  }

  // Convert Google Drive sharing/viewer URLs into direct embeddable thumbnail URLs
  const driveFileMatch = candidate.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1200`;
  }
  const driveQueryMatch = candidate.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i);
  if (driveQueryMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveQueryMatch[1]}&sz=w1200`;
  }

  // Convert Dropbox share URLs (?dl=0 / ?dl=1) to direct raw image URLs
  if (/^https?:\/\/(?:www\.)?dropbox\.com\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString().slice(0, 500);
    } catch {
      return candidate.slice(0, 500);
    }
  }

  return isSafeUrl(candidate, true) ? candidate.slice(0, 500) : '';
}

const LEGACY_GIG_IMAGE_UPGRADES: Record<string, string> = {
  '/assets/aistudio/wordpress-website_3e5e4532.jpg':
    '/src/assets/images/gig_wordpress_hd_1797686145002.jpg',
  '/assets/aistudio/landing-page-design-4_6f6f4fb6.jpg':
    '/src/assets/images/gig_landing_hd_1797686147256.jpg',
  '/assets/aistudio/woocommerce-website-6_a9153faa.jpg':
    '/src/assets/images/gig_woocommerce_hd_1797686147609.jpg',
  '/assets/aistudio/restaurant-website-7_1bb244ea.jpg':
    '/src/assets/images/gig_restaurant_hd_1797686146136.jpg',
};

export function upgradeLegacyGigImageUrl(url: string | null | undefined): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) {
    return '/src/assets/images/gig_wordpress_hd_1797686145002.jpg';
  }
  return LEGACY_GIG_IMAGE_UPGRADES[trimmed] ?? trimmed;
}

export function clampBound(value: string, minLen: number, maxLen: number, fallback: string): string {
  const trimmed = value.trim().slice(0, maxLen);
  if (trimmed.length < minLen) return fallback.slice(0, maxLen);
  return trimmed;
}

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function isAuthorizedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | undefined
): boolean {
  if (!email || !emailVerified) return false;
  return email.trim().toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase();
}

export function validateSupabaseAdminEmailInput(email: string): {
  valid: boolean;
  cleanEmail: string;
  error?: string;
} {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    return { valid: false, cleanEmail, error: 'Please enter a valid email address.' };
  }
  if (cleanEmail !== OWNER_ADMIN_EMAIL.toLowerCase()) {
    return {
      valid: false,
      cleanEmail,
      error: `Only the authorized owner email (${OWNER_ADMIN_EMAIL}) can sign in to the CMS Studio.`,
    };
  }
  return { valid: true, cleanEmail };
}

export function getDefaultCmsConfig(): PortfolioCmsConfig {
  const en = TRANSLATIONS.en;
  return {
    hero: {
      kicker: en.hero.kicker,
      greetingPrefix: en.hero.greetingPrefix,
      greetingName: en.hero.greetingName,
      creativeWord: en.hero.creativeWord,
      roles: [...en.hero.roles],
      bio: en.hero.bio,
      portraitUrl: ABOUT_PORTRAIT_URL,
      hireCta: en.hero.hireCta,
      portfolioCta: en.hero.portfolioCta,
      estimateCta: en.hero.estimateCta,
      fiverrUrl: FIVERR_PROFILE_URL,
    },
    about: {
      heading: en.about.heading,
      ambitionTitle: en.about.ambitionTitle,
      paragraph1: en.about.paragraph1,
      paragraph2: en.about.paragraph2,
      yearsBadge: '5+ Years',
      websitesBadge: '120+',
      ratingBadge: '5.0 ★',
      cvUrl: CV_PDF_URL,
    },
    contactInfo: {
      fullName: CONTACT_INFO.fullName,
      brandName: CONTACT_INFO.brandName,
      email: CONTACT_INFO.email,
      phoneDisplay: CONTACT_INFO.phoneDisplay,
      phoneHref: CONTACT_INFO.phoneHref,
      whatsappUrl: CONTACT_INFO.whatsappUrl,
      address: CONTACT_INFO.address,
      availabilityNote: en.contact.availabilityNote,
      socials: CONTACT_INFO.socials.map((s) => ({ ...s })),
    },
    seo: {
      siteTitle: 'Website Designer — Rakib Hossain | Custom Web & WordPress',
      metaDescription:
        'Hire Rakib Hossain, a freelance Website Designer crafting fast, SEO-ready business, WooCommerce, Elementor, and React websites.',
      keywords:
        'website designer, freelance website designer, custom website designer, WordPress website designer, business website designer, Rakib Hossain, RHportfolio',
      ogTitle: 'Website Designer — Rakib Hossain | RHportfolio',
      ogDescription:
        'Work with a results-driven Website Designer for custom WordPress, WooCommerce, landing pages, and high-speed React web applications.',
      ogImageUrl: ABOUT_PORTRAIT_URL,
      siteName: 'RHportfolio — Rakib Hossain',
      canonicalUrl: '',
      robots: 'index, follow',
      schemaServiceType:
        'Website Designer, Custom Website Design, WordPress Website Design, Elementor Website Design, WooCommerce E-commerce Websites, Landing Page Design',
    },
    services: SERVICES_LIST.map((item) => ({ ...item })),
    skillCards: EXPERIENCE_CARDS.map((card) => ({ ...card, items: [...card.items] })),
    codingTechnologies: CODING_TECH_STACK.map((tech) => ({ ...tech })),
    workPillars: WORK_PILLARS.map((pillar) => ({ ...pillar })),
    projects: PORTFOLIO_PROJECTS.map((project) => ({
      ...project,
      stack: [...project.stack],
      outcomes: [...project.outcomes],
      beforeAfter: { ...project.beforeAfter },
    })),
    fiverrGigs: FIVERR_GIGS.map((gig) => ({
      ...gig,
      tiers: {
        basic: { ...gig.tiers.basic, included: [...gig.tiers.basic.included] },
        standard: { ...gig.tiers.standard, included: [...gig.tiers.standard.included] },
        premium: { ...gig.tiers.premium, included: [...gig.tiers.premium.included] },
      },
    })),
    achievements: ACHIEVEMENTS.map((stat) => ({ ...stat })),
    reviews: FIVERR_REVIEWS.map((review) => ({ ...review })),
  };
}

export function normalizeFiverrUrl(url: string | undefined, fallback: string): string {
  if (!url || !url.trim()) return fallback;
  let trimmed = url.trim().slice(0, 500);
  const lower = trimmed.toLowerCase();

  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    trimmed.startsWith('//')
  ) {
    return fallback;
  }

  if (/^(www\.)?fiverr\.com(\/|$)/i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return fallback;
  }

  if (
    trimmed.toLowerCase().includes('rakib_wp_expert') ||
    /^https?:\/\/(www\.)?fiverr\.com\/?(\?.*)?$/i.test(trimmed)
  ) {
    return fallback;
  }

  return trimmed;
}

export function mergeWithDefaultCmsConfig(raw: unknown): PortfolioCmsConfig {
  const defaults = getDefaultCmsConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const data = raw as Partial<PortfolioCmsConfig>;
  const rawHero: Partial<PortfolioCmsConfig['hero']> =
    data.hero && typeof data.hero === 'object' ? data.hero : {};
  const rawProjects =
    Array.isArray(data.projects) && data.projects.length > 0
      ? data.projects.slice(0, 30)
      : defaults.projects;
  const rawGigs =
    Array.isArray(data.fiverrGigs) && data.fiverrGigs.length > 0
      ? data.fiverrGigs.slice(0, 12)
      : defaults.fiverrGigs;

  const resolvedHeroFiverrUrl = normalizeFiverrUrl(rawHero.fiverrUrl, defaults.hero.fiverrUrl);

  const LEGACY_HERO_BIO =
    "Hi, I am Rakib, an expert in designing WordPress websites using Elementor Pro. I specialize in creating responsive, fast, SEO-optimized websites, including business websites, ecommerce sites, and more. I can also convert PSD, Figma, or web pages/themes to WordPress sites. Let's work together to boost your business!";
  const LEGACY_HERO_ROLES =
    'Website Designer|WordPress Developer|Elementor Expert|WooCommerce Builder';
  const LEGACY_ABOUT_P2 =
    "Whether you need a custom WooCommerce storefront with Stripe & PayPal payments, a conversion-focused sales funnel, or Core Web Vitals speed optimization, every build is structured so your team can update pages effortlessly. Let's work together to boost your business.";

  const rawRoles =
    Array.isArray(data.hero?.roles) && data.hero.roles.length > 0
      ? data.hero.roles.filter((r): r is string => typeof r === 'string' && r.trim().length > 0).slice(0, 10)
      : defaults.hero.roles;
  const resolvedRoles =
    rawRoles.join('|') === LEGACY_HERO_ROLES ? defaults.hero.roles : rawRoles;

  const resolvedBio =
    typeof rawHero.bio === 'string' && rawHero.bio.trim() === LEGACY_HERO_BIO
      ? defaults.hero.bio
      : rawHero.bio ?? defaults.hero.bio;

  const rawAbout: Partial<PortfolioCmsConfig['about']> =
    data.about && typeof data.about === 'object' ? data.about : {};
  const resolvedAboutP2 =
    typeof rawAbout.paragraph2 === 'string' && rawAbout.paragraph2.trim() === LEGACY_ABOUT_P2
      ? defaults.about.paragraph2
      : rawAbout.paragraph2 ?? defaults.about.paragraph2;

  return {
    hero: {
      ...defaults.hero,
      ...rawHero,
      bio: resolvedBio,
      fiverrUrl: resolvedHeroFiverrUrl,
      roles: resolvedRoles,
    },
    about: {
      ...defaults.about,
      ...rawAbout,
      paragraph2: resolvedAboutP2,
    },
    contactInfo: {
      ...defaults.contactInfo,
      ...(data.contactInfo && typeof data.contactInfo === 'object' ? data.contactInfo : {}),
      socials: (() => {
        if (!Array.isArray(data.contactInfo?.socials)) {
          return defaults.contactInfo.socials;
        }
        const existing = data.contactInfo.socials.slice(0, 10).map((item) => {
          if (!item || typeof item !== 'object') return item;
          const label = typeof item.label === 'string' ? item.label.trim().toLowerCase() : '';
          const href = typeof item.href === 'string' ? item.href.trim() : '';
          if (
            (label === 'facebook' || href.includes('facebook.com')) &&
            (!href || /^https?:\/\/(www\.)?facebook\.com\/?$/i.test(href))
          ) {
            return { ...item, label: item.label || 'Facebook', href: FACEBOOK_PROFILE_URL };
          }
          if (
            (label === 'instagram' || href.includes('instagram.com')) &&
            (!href || /^https?:\/\/(www\.)?instagram\.com\/?$/i.test(href))
          ) {
            return { ...item, label: item.label || 'Instagram', href: INSTAGRAM_PROFILE_URL };
          }
          return item;
        });
        const hasBehance = existing.some(
          (item) =>
            item &&
            typeof item.label === 'string' &&
            (item.label.toLowerCase().includes('behance') ||
              (typeof item.href === 'string' && item.href.toLowerCase().includes('behance.net')))
        );
        const withBehance = hasBehance
          ? existing
          : [{ label: 'Behance', href: BEHANCE_PROFILE_URL }, ...existing];
        const hasFacebook = withBehance.some(
          (item) =>
            item &&
            typeof item.label === 'string' &&
            (item.label.toLowerCase().includes('facebook') ||
              (typeof item.href === 'string' && item.href.toLowerCase().includes('facebook.com')))
        );
        const withFacebook = hasFacebook
          ? withBehance
          : [...withBehance, { label: 'Facebook', href: FACEBOOK_PROFILE_URL }];
        const hasInstagram = withFacebook.some(
          (item) =>
            item &&
            typeof item.label === 'string' &&
            (item.label.toLowerCase().includes('instagram') ||
              (typeof item.href === 'string' && item.href.toLowerCase().includes('instagram.com')))
        );
        return (hasInstagram
          ? withFacebook
          : [...withFacebook, { label: 'Instagram', href: INSTAGRAM_PROFILE_URL }]
        ).slice(0, 10);
      })(),
    },
    seo: {
      ...defaults.seo,
      ...(data.seo && typeof data.seo === 'object' ? data.seo : {}),
    },
    services: (() => {
      if (!Array.isArray(data.services) || data.services.length === 0) {
        return defaults.services;
      }
      const existing = data.services.slice(0, 20);
      const hasCustomCode = existing.some((s) => s && s.id === 'custom-code-web');
      const customCodeDefault = defaults.services.find((s) => s.id === 'custom-code-web');
      if (!hasCustomCode && customCodeDefault && existing.length < 20) {
        return [...existing, customCodeDefault];
      }
      return existing;
    })(),
    skillCards:
      Array.isArray(data.skillCards) && data.skillCards.length > 0
        ? data.skillCards.slice(0, 10)
        : defaults.skillCards,
    codingTechnologies:
      Array.isArray(data.codingTechnologies) && data.codingTechnologies.length > 0
        ? data.codingTechnologies.slice(0, 32)
        : defaults.codingTechnologies,
    workPillars:
      Array.isArray(data.workPillars) && data.workPillars.length > 0
        ? data.workPillars.slice(0, 12)
        : defaults.workPillars,
    projects: rawProjects.map((proj) => {
      const normalizedProjUrl = normalizeFiverrUrl(proj.liveUrl, resolvedHeroFiverrUrl);
      return {
        ...proj,
        liveUrl:
          normalizedProjUrl === FIVERR_PROFILE_URL ? resolvedHeroFiverrUrl : normalizedProjUrl,
      };
    }),
    fiverrGigs: rawGigs.map((gig) => {
      const normalizedGigUrl = normalizeFiverrUrl(gig.fiverrUrl, resolvedHeroFiverrUrl);
      return {
        ...gig,
        previewImageUrl: upgradeLegacyGigImageUrl(gig.previewImageUrl),
        fiverrUrl:
          normalizedGigUrl === FIVERR_PROFILE_URL ? resolvedHeroFiverrUrl : normalizedGigUrl,
      };
    }),
    achievements:
      Array.isArray(data.achievements) && data.achievements.length > 0
        ? data.achievements.slice(0, 8)
        : defaults.achievements,
    reviews:
      Array.isArray(data.reviews) && data.reviews.length > 0
        ? data.reviews.slice(0, 24)
        : defaults.reviews,
  };
}

export function sanitizeCmsConfigForSave(
  draft: PortfolioCmsConfig,
  uid: string
): PortfolioCmsConfig & { updatedBy: string } {
  const defaults = getDefaultCmsConfig();
  const seoDraft = draft.seo ?? defaults.seo;
  const cleanRoles = draft.hero.roles
    .map((r) => r.trim().slice(0, 60))
    .filter((r) => r.length > 0)
    .slice(0, 10);

  return {
    hero: {
      kicker: clampBound(draft.hero.kicker, 1, 140, defaults.hero.kicker),
      greetingPrefix: clampBound(draft.hero.greetingPrefix, 1, 60, defaults.hero.greetingPrefix),
      greetingName: clampBound(draft.hero.greetingName, 1, 80, defaults.hero.greetingName),
      creativeWord: clampBound(draft.hero.creativeWord, 1, 60, defaults.hero.creativeWord),
      roles: cleanRoles.length > 0 ? cleanRoles : defaults.hero.roles,
      bio: clampBound(draft.hero.bio, 10, 1200, defaults.hero.bio),
      portraitUrl: sanitizeUrl(draft.hero.portraitUrl, defaults.hero.portraitUrl),
      hireCta: clampBound(draft.hero.hireCta, 1, 80, defaults.hero.hireCta),
      portfolioCta: clampBound(draft.hero.portfolioCta, 1, 80, defaults.hero.portfolioCta),
      estimateCta: clampBound(draft.hero.estimateCta, 1, 80, defaults.hero.estimateCta),
      fiverrUrl: sanitizeUrl(
        normalizeFiverrUrl(draft.hero.fiverrUrl, defaults.hero.fiverrUrl),
        defaults.hero.fiverrUrl
      ),
    },
    about: {
      heading: clampBound(draft.about.heading, 1, 200, defaults.about.heading),
      ambitionTitle: clampBound(draft.about.ambitionTitle, 1, 160, defaults.about.ambitionTitle),
      paragraph1: clampBound(draft.about.paragraph1, 1, 1500, defaults.about.paragraph1),
      paragraph2: draft.about.paragraph2.trim().slice(0, 1500),
      yearsBadge: clampBound(draft.about.yearsBadge, 1, 60, defaults.about.yearsBadge),
      websitesBadge: clampBound(draft.about.websitesBadge, 1, 60, defaults.about.websitesBadge),
      ratingBadge: clampBound(draft.about.ratingBadge, 1, 60, defaults.about.ratingBadge),
      cvUrl: sanitizeUrl(draft.about.cvUrl, defaults.about.cvUrl),
    },
    contactInfo: {
      fullName: clampBound(draft.contactInfo.fullName, 1, 120, defaults.contactInfo.fullName),
      brandName: clampBound(draft.contactInfo.brandName, 1, 80, defaults.contactInfo.brandName),
      email: clampBound(draft.contactInfo.email, 3, 160, defaults.contactInfo.email),
      phoneDisplay: clampBound(draft.contactInfo.phoneDisplay, 3, 60, defaults.contactInfo.phoneDisplay),
      phoneHref: sanitizeUrl(draft.contactInfo.phoneHref, defaults.contactInfo.phoneHref),
      whatsappUrl: sanitizeUrl(draft.contactInfo.whatsappUrl, defaults.contactInfo.whatsappUrl),
      address: clampBound(draft.contactInfo.address, 2, 200, defaults.contactInfo.address),
      availabilityNote: clampBound(
        draft.contactInfo.availabilityNote,
        2,
        240,
        defaults.contactInfo.availabilityNote
      ),
      socials: draft.contactInfo.socials
        .slice(0, 10)
        .filter((s) => s.label.trim().length > 0)
        .map((s) => ({
          label: s.label.trim().slice(0, 40),
          href: sanitizeUrl(s.href, FIVERR_PROFILE_URL),
        })),
    },
    seo: {
      siteTitle: clampBound(seoDraft.siteTitle, 3, 120, defaults.seo.siteTitle),
      metaDescription: clampBound(seoDraft.metaDescription, 10, 320, defaults.seo.metaDescription),
      keywords: (seoDraft.keywords || '').trim().slice(0, 400),
      ogTitle: clampBound(seoDraft.ogTitle, 3, 120, defaults.seo.ogTitle),
      ogDescription: clampBound(seoDraft.ogDescription, 10, 320, defaults.seo.ogDescription),
      ogImageUrl: sanitizeUrl(seoDraft.ogImageUrl, defaults.seo.ogImageUrl),
      siteName: clampBound(seoDraft.siteName, 2, 100, defaults.seo.siteName),
      canonicalUrl: seoDraft.canonicalUrl.trim() ? sanitizeUrl(seoDraft.canonicalUrl, '') : '',
      robots: clampBound(seoDraft.robots, 3, 60, defaults.seo.robots),
      schemaServiceType: (seoDraft.schemaServiceType || '').trim().slice(0, 400),
    },
    services: draft.services.slice(0, 20).map((item, idx) => ({
      id: clampBound(item.id, 1, 64, `service-${idx + 1}`),
      title: clampBound(item.title, 2, 120, 'WordPress Service'),
      description: clampBound(item.description, 5, 500, 'Custom WordPress solution.'),
      deliverableHint: clampBound(item.deliverableHint, 2, 100, 'Responsive delivery'),
      relatedGigId: clampBound(item.relatedGigId, 1, 64, 'gig-responsive-wp'),
    })),
    skillCards: draft.skillCards.slice(0, 10).map((card, idx) => ({
      id: clampBound(card.id, 1, 64, `skill-card-${idx + 1}`),
      kicker: clampBound(card.kicker, 1, 120, 'Skills'),
      title: clampBound(card.title, 1, 140, 'Technical Capabilities'),
      performance: clampNumber(card.performance, 1, 100, 95),
      initialVisibleCount: clampNumber(card.initialVisibleCount, 1, 30, 8),
      items: card.items
        .map((s) => s.trim().slice(0, 140))
        .filter((s) => s.length > 0)
        .slice(0, 30),
    })),
    codingTechnologies: draft.codingTechnologies.slice(0, 32).map((tech, idx) => ({
      id: clampBound(tech.id, 1, 64, `tech-${idx + 1}`),
      name: clampBound(tech.name, 1, 60, 'Technology'),
      category: tech.category,
      level: clampNumber(tech.level, 1, 100, 90),
    })),
    workPillars: draft.workPillars.slice(0, 12).map((pillar, idx) => ({
      id: clampBound(pillar.id, 1, 64, `pillar-${idx + 1}`),
      title: clampBound(pillar.title, 1, 100, 'Core Specialty'),
      highlight: clampBound(pillar.highlight, 1, 100, 'Production Ready'),
      description: clampBound(pillar.description, 5, 500, 'Modern web architecture.'),
    })),
    projects: draft.projects.slice(0, 30).map((proj, idx) => ({
      id: clampBound(proj.id, 1, 64, `proj-${idx + 1}`),
      title: clampBound(proj.title, 2, 140, 'Featured Project'),
      category: proj.category,
      client: clampBound(proj.client, 2, 100, 'International Client'),
      year: clampBound(proj.year, 4, 12, '2026'),
      loadSpeed: clampBound(proj.loadSpeed, 2, 60, '96 PageSpeed'),
      imageUrl: proj.imageUrl
        ? sanitizeUrl(normalizePortfolioImageUrl(proj.imageUrl), '') || null
        : null,
      summary: clampBound(proj.summary, 5, 800, 'Custom WordPress and web build.'),
      stack: proj.stack.map((s) => s.trim().slice(0, 40)).filter(Boolean).slice(0, 15),
      outcomes: proj.outcomes.map((o) => o.trim().slice(0, 200)).filter(Boolean).slice(0, 10),
      beforeAfter: {
        metricLabel: clampBound(proj.beforeAfter.metricLabel, 2, 100, 'PageSpeed & Conversion'),
        beforeValue: clampBound(proj.beforeAfter.beforeValue, 1, 60, '52 Score'),
        afterValue: clampBound(proj.beforeAfter.afterValue, 1, 60, '97 Score'),
      },
      liveUrl: sanitizeUrl(proj.liveUrl, FIVERR_PROFILE_URL),
    })),
    fiverrGigs: draft.fiverrGigs.slice(0, 12).map((gig, idx) => {
      const sanitizeTier = (tierKey: 'basic' | 'standard' | 'premium') => {
        const tier = gig.tiers[tierKey];
        const fallbackLabel =
          tierKey === 'basic' ? 'Basic' : tierKey === 'standard' ? 'Standard' : 'Premium';
        return {
          label: clampBound(tier.label, 1, 40, fallbackLabel),
          headline: clampBound(tier.headline, 2, 120, fallbackLabel.toUpperCase()),
          price: clampNumber(tier.price, 5, 50000, tierKey === 'basic' ? 50 : tierKey === 'standard' ? 120 : 220),
          summary: clampBound(tier.summary, 4, 400, 'Custom responsive website package.'),
          deliveryDays: clampNumber(tier.deliveryDays, 1, 90, tierKey === 'basic' ? 3 : tierKey === 'standard' ? 5 : 7),
          revisions: clampBound(tier.revisions, 1, 60, 'Unlimited Revisions'),
          included: tier.included
            .map((item) => item.trim().slice(0, 140))
            .filter(Boolean)
            .slice(0, 20),
        };
      };
      return {
        ...gig,
        id: clampBound(gig.id, 1, 64, `gig-${idx + 1}`),
        title: clampBound(gig.title, 3, 180, 'WordPress Package'),
        badgeTag: clampBound(gig.badgeTag, 2, 50, 'PACKAGE'),
        previewImageUrl: sanitizeUrl(
          upgradeLegacyGigImageUrl(gig.previewImageUrl),
          '/src/assets/images/gig_wordpress_hd_1797686145002.jpg'
        ),
        fiverrUrl: sanitizeUrl(
          normalizeFiverrUrl(gig.fiverrUrl, FIVERR_PROFILE_URL),
          FIVERR_PROFILE_URL
        ),
        tiers: {
          basic: sanitizeTier('basic'),
          standard: sanitizeTier('standard'),
          premium: sanitizeTier('premium'),
        },
      };
    }),
    achievements: draft.achievements.slice(0, 8).map((stat) => ({
      label: clampBound(stat.label, 1, 80, 'Delivered'),
      value: clampBound(stat.value, 1, 40, '100+'),
      context: clampBound(stat.context, 1, 120, 'Verified clients'),
    })),
    reviews: draft.reviews.slice(0, 24).map((rev, idx) => ({
      id: clampBound(rev.id, 1, 64, `rev-${idx + 1}`),
      clientName: clampBound(rev.clientName, 2, 80, 'Client'),
      role: clampBound(rev.role, 2, 100, 'Founder'),
      country: clampBound(rev.country, 2, 60, 'United States'),
      rating: clampNumber(rev.rating, 1, 5, 5),
      projectType: clampBound(rev.projectType, 2, 80, 'WordPress Website'),
      quote: clampBound(rev.quote, 5, 800, 'Great work and fast delivery!'),
    })),
    updatedBy: uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || 'admin',
  };
}

export function resolveDisplayValue(
  defaultEnValue: string | undefined,
  localizedValue: string | undefined,
  activeConfigValue: string | undefined
): string {
  if (
    activeConfigValue !== undefined &&
    defaultEnValue !== undefined &&
    activeConfigValue !== defaultEnValue
  ) {
    return activeConfigValue;
  }
  return localizedValue ?? activeConfigValue ?? defaultEnValue ?? '';
}

export function filterCodingTechnologies(
  items: CodingTechItem[],
  category: 'All' | CodingTechCategory
): CodingTechItem[] {
  if (category === 'All') return items;
  return items.filter((item) => item.category === category);
}

export function upsertArrayItem<T extends { id: string }>(items: T[], nextItem: T): T[] {
  const index = items.findIndex((item) => item.id === nextItem.id);
  if (index === -1) {
    return [...items, nextItem];
  }
  const copy = [...items];
  copy[index] = nextItem;
  return copy;
}

export function removeArrayItemById<T extends { id: string }>(items: T[], id: string): T[] {
  return items.filter((item) => item.id !== id);
}

export function moveArrayItemById<T extends { id: string }>(
  items: T[],
  id: string,
  direction: 'up' | 'down'
): T[] {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return items;
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= items.length) return items;
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy;
}

export function createSafeId(prefix: string, nowMs: number = Date.now()): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'item';
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${cleanPrefix}_${nowMs}_${suffix}`.slice(0, 128);
}
