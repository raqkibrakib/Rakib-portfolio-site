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
  removeArrayItemById,
  resolveDisplayValue,
  sanitizeCmsConfigForSave,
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
