import {
  ESTIMATOR_ADDONS,
  ESTIMATOR_SITE_OPTIONS,
  EstimatorSiteType,
  FiverrGig,
  GigTier,
  GigTierKey,
  PortfolioCategory,
  PortfolioProject,
  ProcessStep,
  QUICK_BRIEF_TEMPLATES,
} from '../data/portfolioData';
import type { SelectedPackageSnapshot } from './emailPayload';

export type { SelectedPackageSnapshot };
export type LogicLanguage = 'en' | 'bn';

export interface ContactFormValues {
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export interface ValidationResult {
  isValid: boolean;
  errors: ContactFormErrors;
}

export interface ProjectEstimateInput {
  siteType: EstimatorSiteType;
  pageCount: number;
  selectedAddonIds: string[];
}

export interface ProjectEstimateResult {
  siteLabel: string;
  serviceTitle: string;
  pageCount: number;
  basePrice: number;
  extraPagesCount: number;
  extraPagesCost: number;
  addonsCost: number;
  totalUsd: number;
  estimatedDays: number;
  selectedAddonLabels: string[];
  budgetLabel: string;
  summaryText: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  values: ContactFormValues,
  lang: LogicLanguage = 'en'
): ValidationResult {
  const errors: ContactFormErrors = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name =
      lang === 'bn' ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.';
  } else if (trimmedName.length < 2) {
    errors.name =
      lang === 'bn'
        ? 'নাম কমপক্ষে ২ অক্ষরের হতে হবে।'
        : 'Name must be at least 2 characters.';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email =
      lang === 'bn'
        ? 'অনুগ্রহ করে আপনার ইমেইল ঠিকানা লিখুন।'
        : 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email =
      lang === 'bn'
        ? 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।'
        : 'Please enter a valid email address.';
  }

  if (!values.service.trim()) {
    errors.service =
      lang === 'bn'
        ? 'অনুগ্রহ করে আপনার প্রয়োজনীয় সেবা নির্বাচন করুন।'
        : 'Please choose the service you need.';
  }

  const trimmedMessage = values.message.trim();
  if (!trimmedMessage) {
    errors.message =
      lang === 'bn'
        ? 'অনুগ্রহ করে আপনার ওয়েবসাইট প্রজেক্ট সম্পর্কে লিখুন।'
        : 'Please describe your website project or goals.';
  } else if (trimmedMessage.length < 15) {
    errors.message =
      lang === 'bn'
        ? 'অনুগ্রহ করে প্রজেক্ট সম্পর্কে কমপক্ষে ১৫ অক্ষর লিখুন।'
        : 'Please provide at least 15 characters about your project.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterPortfolioProjects(
  projects: PortfolioProject[],
  category: PortfolioCategory
): PortfolioProject[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getGigTierDetails(gig: FiverrGig, tierKey: GigTierKey): GigTier {
  return gig.tiers[tierKey];
}

export function formatUsdPrice(amount: number): string {
  return `$${Math.max(0, Math.round(amount))}`;
}

export function formatDeliveryLabel(days: number, lang: LogicLanguage = 'en'): string {
  if (lang === 'bn') {
    return `${days} দিনে ডেলিভারি`;
  }
  return days === 1 ? '1-day delivery' : `${days}-day delivery`;
}

export function calculateProjectEstimate(input: ProjectEstimateInput): ProjectEstimateResult {
  const siteOption =
    ESTIMATOR_SITE_OPTIONS.find((opt) => opt.id === input.siteType) ?? ESTIMATOR_SITE_OPTIONS[1];

  const clampedPages = Math.max(1, Math.min(20, Math.round(input.pageCount)));
  const extraPagesCount = Math.max(0, clampedPages - siteOption.includedPages);
  const extraPagesCost = extraPagesCount * siteOption.pricePerExtraPage;

  const uniqueAddonIds = Array.from(new Set(input.selectedAddonIds));
  const matchedAddons = ESTIMATOR_ADDONS.filter((addon) => uniqueAddonIds.includes(addon.id));

  const addonsCost = matchedAddons.reduce((sum, addon) => sum + addon.price, 0);
  const addonsDays = matchedAddons.reduce((sum, addon) => sum + addon.extraDays, 0);
  const extraPagesDays = Math.floor(extraPagesCount / 3);

  const totalUsd = siteOption.basePrice + extraPagesCost + addonsCost;
  const estimatedDays = siteOption.baseDays + extraPagesDays + addonsDays;
  const selectedAddonLabels = matchedAddons.map((addon) => addon.label);
  const budgetLabel = `Custom Estimate ($${totalUsd})`;

  const addonsText =
    selectedAddonLabels.length > 0 ? selectedAddonLabels.join(', ') : 'Core responsive build only';

  const summaryText = `Project Estimate: ${siteOption.label} (${clampedPages} ${
    clampedPages === 1 ? 'page' : 'pages'
  }) · Add-ons: ${addonsText} · Estimated Total: $${totalUsd} (~${estimatedDays} days delivery).`;

  return {
    siteLabel: siteOption.label,
    serviceTitle: siteOption.serviceTitle,
    pageCount: clampedPages,
    basePrice: siteOption.basePrice,
    extraPagesCount,
    extraPagesCost,
    addonsCost,
    totalUsd,
    estimatedDays,
    selectedAddonLabels,
    budgetLabel,
    summaryText,
  };
}

export function getBriefStarterValues(
  templateId: string,
  lang: LogicLanguage = 'en'
): { service: string; budget: string; message: string } | null {
  const found = QUICK_BRIEF_TEMPLATES.find((item) => item.id === templateId);
  if (!found) return null;

  return {
    service: found.service,
    budget: lang === 'bn' ? found.budgetBn : found.budgetEn,
    message: lang === 'bn' ? found.messageBn : found.messageEn,
  };
}

export function getProcessStepById(
  steps: ProcessStep[],
  stepId: ProcessStep['id']
): ProcessStep {
  return steps.find((step) => step.id === stepId) ?? steps[0];
}

export function buildPackageInquiryPrefill(
  gig: FiverrGig,
  tierKey: GigTierKey,
  lang: LogicLanguage = 'en'
): {
  service: string;
  budget: string;
  message: string;
  packageDetails: SelectedPackageSnapshot;
} {
  const tier = getGigTierDetails(gig, tierKey);
  const lowerTitle = gig.title.toLowerCase();

  let service = 'Custom WordPress Website Design';
  if (gig.id === 'gig-custom-coding' || lowerTitle.includes('react') || lowerTitle.includes('next')) {
    service = 'Business Website Development';
  } else if (lowerTitle.includes('ecommerce') || lowerTitle.includes('woocommerce')) {
    service = 'WooCommerce E-commerce Websites';
  } else if (lowerTitle.includes('landing')) {
    service = 'Landing Page Design';
  }

  const budget = `${tier.label} Package ($${tier.price})`;
  const allDeliverables = tier.included.join(' · ');

  const rawMessage =
    lang === 'bn'
      ? `হ্যালো রাকিব, আমি আপনার "${gig.title}" সেবার ${tier.label} প্যাকেজ ($${tier.price} · ${tier.deliveryDays} দিন ডেলিভারি · ${tier.revisions}) নিতে আগ্রহী।\nঅন্তর্ভুক্ত সব ফিচার: ${allDeliverables}।`
      : `Hi Rakib, I would like to order the ${tier.label} Package ($${tier.price}, ${tier.deliveryDays}-day delivery, ${tier.revisions}) for "${gig.title}".\nIncluded deliverables: ${allDeliverables}.`;

  const message = rawMessage.slice(0, 1950);

  const packageDetails: SelectedPackageSnapshot = {
    gigId: gig.id,
    gigTitle: gig.title,
    tierKey,
    tierLabel: tier.label,
    headline: tier.headline,
    price: tier.price,
    deliveryDays: tier.deliveryDays,
    revisions: tier.revisions,
    summary: tier.summary,
    included: [...tier.included],
    fiverrUrl: gig.fiverrUrl,
  };

  return { service, budget, message, packageDetails };
}

