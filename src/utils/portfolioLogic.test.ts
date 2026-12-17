import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPackageInquiryPrefill,
  calculateProjectEstimate,
  filterPortfolioProjects,
  formatDeliveryLabel,
  formatUsdPrice,
  getBriefStarterValues,
  getGigTierDetails,
  getProcessStepById,
  validateContactForm,
} from './portfolioLogic';
import {
  CLIENT_PROCESS_STEPS,
  FIVERR_GIGS,
  PORTFOLIO_PROJECTS,
} from '../data/portfolioData';

test('validateContactForm rejects empty fields with clear field errors', () => {
  const result = validateContactForm({
    name: ' ',
    email: 'not-an-email',
    service: '',
    budget: '$80 - $150',
    message: 'Too short',
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.service);
  assert.ok(result.errors.message);
});

test('validateContactForm accepts complete valid client inquiry', () => {
  const result = validateContactForm({
    name: 'Sarah Jenkins',
    email: 'sarah@example.com',
    service: 'WooCommerce E-commerce Websites',
    budget: '$150 - $300',
    message: 'Looking for a 6-page WooCommerce store built with Elementor Pro.',
  });

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('filterPortfolioProjects returns all projects for All and filters by category', () => {
  const all = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'All');
  assert.equal(all.length, PORTFOLIO_PROJECTS.length);

  const woo = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'WooCommerce');
  assert.equal(woo.length, 1);
  assert.equal(woo[0].category, 'WooCommerce');

  const restaurant = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'Restaurant');
  assert.equal(restaurant.length, 2);
  assert.ok(restaurant.every((project) => project.category === 'Restaurant'));
  assert.ok(restaurant.some((project) => project.id === 'proj-foodron-bd'));

  const business = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'Business');
  assert.equal(business.length, 2);
  assert.ok(business.every((project) => project.category === 'Business'));
  assert.ok(business.some((project) => project.id === 'proj-bazarbd-tracker'));

  const landing = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'Landing Page');
  assert.equal(landing.length, 2);
  assert.ok(landing.every((project) => project.category === 'Landing Page'));
  assert.ok(landing.some((project) => project.id === 'proj-clientvault-app'));
});

test('getGigTierDetails returns the selected tier pricing and deliverables', () => {
  const mainGig = FIVERR_GIGS[0];
  const basic = getGigTierDetails(mainGig, 'basic');
  const standard = getGigTierDetails(mainGig, 'standard');
  const premium = getGigTierDetails(mainGig, 'premium');

  assert.equal(basic.price, 80);
  assert.equal(standard.price, 120);
  assert.equal(premium.price, 220);
  assert.ok(standard.included.length > basic.included.length);
});

test('formatUsdPrice and formatDeliveryLabel format gig metadata consistently', () => {
  assert.equal(formatUsdPrice(120), '$120');
  assert.equal(formatDeliveryLabel(1), '1-day delivery');
  assert.equal(formatDeliveryLabel(5), '5-day delivery');
});

test('calculateProjectEstimate calculates base pricing without add-ons or extra pages', () => {
  const estimate = calculateProjectEstimate({
    siteType: 'business',
    pageCount: 4,
    selectedAddonIds: [],
  });

  assert.equal(estimate.totalUsd, 80);
  assert.equal(estimate.extraPagesCount, 0);
  assert.equal(estimate.extraPagesCost, 0);
  assert.equal(estimate.addonsCost, 0);
  assert.equal(estimate.estimatedDays, 4);
  assert.equal(estimate.budgetLabel, 'Custom Estimate ($80)');
  assert.match(estimate.summaryText, /Business Website \(4 pages\)/);
});

test('calculateProjectEstimate adds extra pages, deduplicates add-ons, and clamps invalid page counts', () => {
  const estimate = calculateProjectEstimate({
    siteType: 'woocommerce',
    pageCount: 8, // includes 5 -> 3 extra pages * $15 = $45, +1 day
    selectedAddonIds: ['figma-to-wp', 'payment-gateway', 'figma-to-wp'], // $35 + $25 = $60, +2 days
  });

  assert.equal(estimate.basePrice, 100);
  assert.equal(estimate.extraPagesCount, 3);
  assert.equal(estimate.extraPagesCost, 45);
  assert.equal(estimate.addonsCost, 60);
  assert.equal(estimate.totalUsd, 205);
  assert.equal(estimate.estimatedDays, 9);
  assert.deepEqual(estimate.selectedAddonLabels, [
    'Figma / PSD to WordPress',
    'Stripe & PayPal Setup',
  ]);

  const clamped = calculateProjectEstimate({
    siteType: 'landing',
    pageCount: -5,
    selectedAddonIds: [],
  });
  assert.equal(clamped.pageCount, 1);
  assert.equal(clamped.totalUsd, 40);
});

test('validateContactForm and formatDeliveryLabel support Bengali localization', () => {
  const result = validateContactForm(
    {
      name: '',
      email: 'invalid',
      service: '',
      budget: '$80 – $150',
      message: 'hi',
    },
    'bn'
  );

  assert.equal(result.isValid, false);
  assert.match(result.errors.name || '', /নাম/);
  assert.match(result.errors.email || '', /ইমেইল/);
  assert.equal(formatDeliveryLabel(5, 'bn'), '5 দিনে ডেলিভারি');
});

test('getBriefStarterValues returns localized prefill values and passes validation with name/email', () => {
  const enBrief = getBriefStarterValues('woocommerce-store', 'en');
  assert.ok(enBrief);
  assert.equal(enBrief.service, 'WooCommerce E-commerce Websites');
  assert.match(enBrief.message, /WooCommerce/);

  const bnBrief = getBriefStarterValues('figma-to-wp', 'bn');
  assert.ok(bnBrief);
  assert.match(bnBrief.message, /Figma/);

  const validation = validateContactForm(
    {
      name: 'David Kim',
      email: 'david@agency.io',
      service: enBrief.service,
      budget: enBrief.budget,
      message: enBrief.message,
    },
    'en'
  );
  assert.equal(validation.isValid, true);
  assert.equal(getBriefStarterValues('non-existent', 'en'), null);
});

test('getProcessStepById resolves active step cleanly with fallback', () => {
  const step = getProcessStepById(CLIENT_PROCESS_STEPS, 'optimization');
  assert.equal(step.number, '03');
  assert.ok(step.deliverables.length >= 3);
});

test('buildPackageInquiryPrefill formats Basic, Standard, and Premium package inquiries cleanly', () => {
  const customCodingGig = FIVERR_GIGS.find((g) => g.id === 'gig-custom-coding');
  assert.ok(customCodingGig);

  const standardEn = buildPackageInquiryPrefill(customCodingGig, 'standard', 'en');
  assert.equal(standardEn.budget, 'Standard Package ($220)');
  assert.equal(standardEn.service, 'Business Website Development');
  assert.match(standardEn.message, /Standard Package \(\$220, 7-day delivery/);
  assert.equal(standardEn.packageDetails.price, 220);
  assert.equal(
    standardEn.packageDetails.included.length,
    customCodingGig.tiers.standard.included.length
  );
  assert.ok(standardEn.message.includes(customCodingGig.tiers.standard.included.at(-1)!));

  const ecommerceGig = FIVERR_GIGS.find((g) => g.id === 'gig-ecommerce');
  assert.ok(ecommerceGig);
  const premiumBn = buildPackageInquiryPrefill(ecommerceGig, 'premium', 'bn');
  assert.equal(premiumBn.service, 'WooCommerce E-commerce Websites');
  assert.equal(premiumBn.budget, 'Premium Package ($160)');
  assert.match(premiumBn.message, /\$160/);
  assert.equal(premiumBn.packageDetails.tierKey, 'premium');
});
