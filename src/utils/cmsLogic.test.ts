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
  assert.equal(isSafeUrl('https://www.fiverr.com/rakib_wp_expert'), true);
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
  assert.equal(sanitized.hero.fiverrUrl, 'https://www.fiverr.com/rakib_wp_expert');
  assert.equal(sanitized.codingTechnologies[0].level, 100);
  assert.equal(sanitized.fiverrGigs[0].tiers.standard.price, 50000);
  assert.equal(sanitized.fiverrGigs[0].tiers.basic.deliveryDays, 1);
  assert.ok(sanitized.fiverrGigs.some((g) => g.id === 'gig-custom-coding'));
  assert.equal(sanitized.updatedBy, 'uid_123');
});

test('mergeWithDefaultCmsConfig safely hydrates partial remote payloads', () => {
  const merged = mergeWithDefaultCmsConfig({
    hero: { greetingName: 'RAKIB PRO!' },
  });
  assert.equal(merged.hero.greetingName, 'RAKIB PRO!');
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

  const id = createSafeId('inq!@#', 1700000000);
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
});
