import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OWNER_ADMIN_EMAIL,
  createSafeId,
  filterCodingTechnologies,
  getDefaultCmsConfig,
  isAuthorizedAdminEmail,
  isSafeUrl,
  mergeWithDefaultCmsConfig,
  moveArrayItemById,
  normalizeFiverrUrl,
  normalizePortfolioImageUrl,
  removeArrayItemById,
  resolveDisplayValue,
  sanitizeCmsConfigForSave,
  upgradeLegacyGigImageUrl,
  upsertArrayItem,
  validateSupabaseAdminEmailInput,
} from './cmsLogic';

test('getDefaultCmsConfig includes coding technologies and coding skill card', () => {
  const defaults = getDefaultCmsConfig();
  assert.ok(defaults.codingTechnologies.length >= 12);
  assert.ok(defaults.codingTechnologies.some((t) => t.name === 'React.js'));
  assert.ok(defaults.codingTechnologies.some((t) => t.name === 'Next.js App Router'));
  assert.ok(defaults.skillCards.some((c) => c.id === 'coding-tech-stack'));
});

test('filterCodingTechnologies filters by Frontend, Backend & DB, CMS & Tooling', () => {
  const defaults = getDefaultCmsConfig();
  const all = filterCodingTechnologies(defaults.codingTechnologies, 'All');
  const frontend = filterCodingTechnologies(defaults.codingTechnologies, 'Frontend');
  const backend = filterCodingTechnologies(defaults.codingTechnologies, 'Backend & DB');
  const cms = filterCodingTechnologies(defaults.codingTechnologies, 'CMS & Tooling');

  assert.equal(all.length, defaults.codingTechnologies.length);
  assert.ok(frontend.every((item) => item.category === 'Frontend'));
  assert.ok(backend.every((item) => item.category === 'Backend & DB'));
  assert.ok(cms.every((item) => item.category === 'CMS & Tooling'));
});

test('isAuthorizedAdminEmail requires exact owner email AND verified flag', () => {
  assert.equal(isAuthorizedAdminEmail(OWNER_ADMIN_EMAIL, true), true);
  assert.equal(isAuthorizedAdminEmail(OWNER_ADMIN_EMAIL.toUpperCase(), true), true);
  assert.equal(isAuthorizedAdminEmail(OWNER_ADMIN_EMAIL, false), false);
  assert.equal(isAuthorizedAdminEmail('other@gmail.com', true), false);
  assert.equal(isAuthorizedAdminEmail(null, true), false);
});

test('validateSupabaseAdminEmailInput authorizes only owner email and normalizes case', () => {
  const valid = validateSupabaseAdminEmailInput(`  ${OWNER_ADMIN_EMAIL.toUpperCase()} `);
  assert.equal(valid.valid, true);
  assert.equal(valid.cleanEmail, OWNER_ADMIN_EMAIL);

  const wrongEmail = validateSupabaseAdminEmailInput('someone@example.com');
  assert.equal(wrongEmail.valid, false);
  assert.ok(wrongEmail.error?.includes(OWNER_ADMIN_EMAIL));

  const badFormat = validateSupabaseAdminEmailInput('not-an-email');
  assert.equal(badFormat.valid, false);
});

test('isSafeUrl blocks javascript and data URIs while allowing https and relative paths', () => {
  assert.equal(isSafeUrl('https://www.fiverr.com/s/WeovgYd'), true);
  assert.equal(isSafeUrl('/assets/aistudio/cv.pdf'), true);
  assert.equal(isSafeUrl('mailto:raqkibrony@gmail.com'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example.com'), false);
});

test('sanitizeCmsConfigForSave clamps oversized strings, strips bad URLs, and sets updatedBy', () => {
  const draft = getDefaultCmsConfig();
  draft.hero.greetingName = 'A'.repeat(200);
  draft.hero.fiverrUrl = 'javascript:alert(1)';
  draft.codingTechnologies[0].level = 250;
  draft.fiverrGigs[0].tiers.standard.price = 999999;
  draft.fiverrGigs[0].tiers.basic.deliveryDays = 0;

  const sanitized = sanitizeCmsConfigForSave(draft, 'uid_123');
  assert.equal(sanitized.hero.greetingName.length, 80);
  assert.equal(sanitized.hero.fiverrUrl, 'https://www.fiverr.com/s/WeovgYd');
  assert.equal(sanitized.codingTechnologies[0].level, 100);
  assert.equal(sanitized.fiverrGigs[0].tiers.standard.price, 50000);
  assert.equal(sanitized.fiverrGigs[0].tiers.basic.deliveryDays, 1);
  assert.ok(sanitized.fiverrGigs.some((g) => g.id === 'gig-custom-coding'));
  assert.equal(sanitized.updatedBy, 'uid_123');
});

test('mergeWithDefaultCmsConfig safely hydrates partial remote payloads and upgrades legacy Fiverr, Facebook, and Instagram URLs', () => {
  const merged = mergeWithDefaultCmsConfig({
    hero: { greetingName: 'RAKIB PRO!', fiverrUrl: 'https://www.fiverr.com/rakib_wp_expert' },
    contactInfo: {
      socials: [
        { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
        { label: 'Facebook', href: 'https://www.facebook.com/' },
        { label: 'Instagram', href: 'https://www.instagram.com/' },
      ],
    },
  });
  assert.equal(merged.hero.greetingName, 'RAKIB PRO!');
  assert.equal(merged.hero.fiverrUrl, 'https://www.fiverr.com/s/WeovgYd');
  assert.ok(
    merged.contactInfo.socials.some((s) => s.href === 'https://www.behance.net/mdrony202')
  );
  assert.ok(
    merged.contactInfo.socials.some((s) => s.href === 'https://www.facebook.com/mdrakib.roni.1')
  );
  assert.ok(
    merged.contactInfo.socials.some(
      (s) => s.href === 'https://www.instagram.com/mdrakib2591/?hl=en'
    )
  );
  assert.ok(merged.services.length > 0);
  assert.ok(merged.codingTechnologies.length > 0);
});

test('resolveDisplayValue prefers localized string unless customized by admin', () => {
  assert.equal(resolveDisplayValue('RAKIB!', 'রাকিব!', 'RAKIB!'), 'রাকিব!');
  assert.equal(resolveDisplayValue('RAKIB!', 'রাকিব!', 'RAKIB STUDIO!'), 'RAKIB STUDIO!');
});

test('upsertArrayItem, removeArrayItemById, and createSafeId work predictably', () => {
  const list = [{ id: 'a', val: 1 }, { id: 'b', val: 2 }];
  const updated = upsertArrayItem(list, { id: 'b', val: 99 });
  assert.equal(updated.length, 2);
  assert.equal(updated[1].val, 99);

  const added = upsertArrayItem(updated, { id: 'c', val: 3 });
  assert.equal(added.length, 3);

  const removed = removeArrayItemById(added, 'a');
  assert.equal(removed.length, 2);
  assert.equal(removed.some((i) => i.id === 'a'), false);

  const movedUp = moveArrayItemById(added, 'c', 'up');
  assert.deepEqual(
    movedUp.map((i) => i.id),
    ['a', 'c', 'b']
  );

  const movedDown = moveArrayItemById(movedUp, 'a', 'down');
  assert.deepEqual(
    movedDown.map((i) => i.id),
    ['c', 'a', 'b']
  );

  const id = createSafeId('inq!@#', 1700000000);
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
});

test('sanitizeCmsConfigForSave preserves and sanitizes SEO metadata safely', () => {
  const draft = getDefaultCmsConfig();
  draft.seo.siteTitle = 'Custom SEO Portfolio Title';
  draft.seo.ogImageUrl = 'javascript:alert(1)';
  draft.seo.canonicalUrl = 'https://rhportfolio.vercel.app/';

  const sanitized = sanitizeCmsConfigForSave(draft, 'uid_seo');
  assert.equal(sanitized.seo.siteTitle, 'Custom SEO Portfolio Title');
  assert.equal(sanitized.seo.ogImageUrl, draft.hero.portraitUrl);
  assert.equal(sanitized.seo.canonicalUrl, 'https://rhportfolio.vercel.app/');
});

test('normalizePortfolioImageUrl converts Drive/Dropbox/bare links and rejects unsafe schemes', () => {
  assert.equal(
    normalizePortfolioImageUrl('https://drive.google.com/file/d/1AbC_dEf123/view?usp=sharing'),
    'https://drive.google.com/thumbnail?id=1AbC_dEf123&sz=w1200'
  );
  assert.equal(
    normalizePortfolioImageUrl('https://drive.google.com/open?id=9ZyX_12345'),
    'https://drive.google.com/thumbnail?id=9ZyX_12345&sz=w1200'
  );
  assert.equal(
    normalizePortfolioImageUrl('https://www.dropbox.com/s/abc123/site.png?dl=0'),
    'https://www.dropbox.com/s/abc123/site.png?raw=1'
  );
  assert.equal(
    normalizePortfolioImageUrl('i.imgur.com/sample.png'),
    'https://i.imgur.com/sample.png'
  );
  assert.equal(
    normalizePortfolioImageUrl('/api/uploads/portfolio/proj_123_abcd.webp'),
    '/api/uploads/portfolio/proj_123_abcd.webp'
  );
  assert.equal(normalizePortfolioImageUrl('data:image/png;base64,abc'), '');
  assert.equal(normalizePortfolioImageUrl('javascript:alert(1)'), '');
});

test('normalizeFiverrUrl upgrades bare URLs, adds missing https protocol, and propagates hero Fiverr link', () => {
  const fallback = 'https://www.fiverr.com/s/WeovgYd';
  assert.equal(normalizeFiverrUrl('fiverr.com/rakib_dev', fallback), 'https://fiverr.com/rakib_dev');
  assert.equal(
    normalizeFiverrUrl('www.fiverr.com/rakib_dev', fallback),
    'https://www.fiverr.com/rakib_dev'
  );
  assert.equal(normalizeFiverrUrl('https://www.fiverr.com/', fallback), fallback);
  assert.equal(normalizeFiverrUrl('javascript:alert(1)', fallback), fallback);

  const merged = mergeWithDefaultCmsConfig({
    hero: { fiverrUrl: 'www.fiverr.com/rakib_custom_profile' },
    fiverrGigs: [
      { ...getDefaultCmsConfig().fiverrGigs[0], fiverrUrl: fallback },
      { ...getDefaultCmsConfig().fiverrGigs[1], fiverrUrl: 'https://www.fiverr.com/rakib_custom_profile/custom-gig' },
    ],
  });
  assert.equal(merged.hero.fiverrUrl, 'https://www.fiverr.com/rakib_custom_profile');
  assert.equal(merged.fiverrGigs[0].fiverrUrl, 'https://www.fiverr.com/rakib_custom_profile');
  assert.equal(
    merged.fiverrGigs[1].fiverrUrl,
    'https://www.fiverr.com/rakib_custom_profile/custom-gig'
  );
});

test('upgradeLegacyGigImageUrl upgrades old compressed gig images while keeping custom URLs', () => {
  assert.equal(
    upgradeLegacyGigImageUrl('/assets/aistudio/wordpress-website_3e5e4532.jpg'),
    '/src/assets/images/gig_wordpress_hd_1797686145002.jpg'
  );
  assert.equal(
    upgradeLegacyGigImageUrl('/assets/aistudio/landing-page-design-4_6f6f4fb6.jpg'),
    '/src/assets/images/gig_landing_hd_1797686147256.jpg'
  );
  assert.equal(
    upgradeLegacyGigImageUrl('/assets/aistudio/woocommerce-website-6_a9153faa.jpg'),
    '/src/assets/images/gig_woocommerce_hd_1797686147609.jpg'
  );
  assert.equal(
    upgradeLegacyGigImageUrl('/assets/aistudio/restaurant-website-7_1bb244ea.jpg'),
    '/src/assets/images/gig_restaurant_hd_1797686146136.jpg'
  );
  assert.equal(
    upgradeLegacyGigImageUrl('https://cdn.example.com/custom-gig.png'),
    'https://cdn.example.com/custom-gig.png'
  );

  const merged = mergeWithDefaultCmsConfig({
    fiverrGigs: [
      {
        ...getDefaultCmsConfig().fiverrGigs[0],
        previewImageUrl: '/assets/aistudio/restaurant-website-7_1bb244ea.jpg',
      },
    ],
  });
  assert.equal(
    merged.fiverrGigs[0].previewImageUrl,
    '/src/assets/images/gig_restaurant_hd_1797686146136.jpg'
  );
});

test('mergeWithDefaultCmsConfig adds custom-code-web service and upgrades legacy default copy without overwriting custom text', () => {
  const defaults = getDefaultCmsConfig();
  const legacyServices = defaults.services.filter((s) => s.id !== 'custom-code-web');
  const merged = mergeWithDefaultCmsConfig({
    hero: {
      bio: "Hi, I am Rakib, an expert in designing WordPress websites using Elementor Pro. I specialize in creating responsive, fast, SEO-optimized websites, including business websites, ecommerce sites, and more. I can also convert PSD, Figma, or web pages/themes to WordPress sites. Let's work together to boost your business!",
      roles: ['Website Designer', 'WordPress Developer', 'Elementor Expert', 'WooCommerce Builder'],
    },
    about: {
      paragraph2:
        "Whether you need a custom WooCommerce storefront with Stripe & PayPal payments, a conversion-focused sales funnel, or Core Web Vitals speed optimization, every build is structured so your team can update pages effortlessly. Let's work together to boost your business.",
    },
    services: legacyServices,
  });

  assert.ok(merged.services.some((s) => s.id === 'custom-code-web'));
  assert.ok(merged.hero.roles.includes('Custom Code Developer'));
  assert.ok(merged.hero.bio.includes('custom-coded'));
  assert.ok(merged.about.paragraph2.includes('custom-coded'));

  const customMerged = mergeWithDefaultCmsConfig({
    hero: { bio: 'My custom owner bio text here.' },
  });
  assert.equal(customMerged.hero.bio, 'My custom owner bio text here.');
});
