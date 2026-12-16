import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGmailComposeUrl,
  buildMailtoFallbackUrl,
  buildOwnerEmailContent,
  resolveSafeOwnerRecipients,
  validateNotifyPayload,
} from './emailPayload.ts';

test('validateNotifyPayload accepts valid client inquiry with full package snapshot', () => {
  const result = validateNotifyPayload({
    name: 'Alex Morgan',
    email: 'alex@example.com',
    service: 'Custom WordPress Website Design',
    budget: 'Standard Package ($120)',
    message: 'Please build a 5-page WordPress business website with Stripe checkout.',
    language: 'en',
    packageDetails: {
      gigId: 'gig-responsive-wp',
      gigTitle: 'Build responsive wordpress website design',
      tierKey: 'standard',
      tierLabel: 'Standard',
      headline: 'BUSINESS & E-COMMERCE READY',
      price: 120,
      deliveryDays: 5,
      revisions: 'Unlimited Revisions',
      summary: '4-5 Elegant Pages, HD Graphics, Contact Form, Blog & Starter Store Setup',
      included: ['4-5 custom responsive pages', 'Stripe / PayPal payment setup'],
      fiverrUrl: 'https://www.fiverr.com/rakib_wp_expert',
    },
  });

  assert.equal(result.valid, true);
  assert.equal(result.data?.packageDetails?.price, 120);
  assert.equal(result.data?.packageDetails?.included.length, 2);
});

test('validateNotifyPayload rejects invalid email and short name', () => {
  const result = validateNotifyPayload({
    name: 'A',
    email: 'not-an-email',
    service: 'Landing Page Design',
    budget: '$25',
    message: 'Need a quick landing page built this week.',
  });

  assert.equal(result.valid, false);
});

test('buildOwnerEmailContent escapes HTML tags and includes all selected package deliverables', () => {
  const validated = validateNotifyPayload({
    name: '<script>alert(1)</script> Jordan',
    email: 'jordan@company.com',
    service: 'Business Website Development',
    budget: 'Premium Package ($380)',
    message: 'Need React + Next.js custom full-stack build with Admin CMS.',
    packageDetails: {
      gigId: 'gig-custom-coding',
      gigTitle: 'Custom Full-Stack Website (React / Next.js / Node.js)',
      tierKey: 'premium',
      tierLabel: 'Premium',
      headline: 'ENTERPRISE FULL-STACK + ADMIN CMS',
      price: 380,
      deliveryDays: 10,
      revisions: 'Unlimited Revisions',
      summary: 'Complete custom web platform with private Admin CMS dashboard.',
      included: [
        '10+ custom routes & views',
        'Live Admin Backend CMS to edit everything',
        'MongoDB / SQL + Firebase Auth RBAC',
      ],
      fiverrUrl: 'javascript:alert(1)',
    },
  });

  assert.equal(validated.valid, true);
  assert.equal(validated.data?.packageDetails?.fiverrUrl, '');

  const email = buildOwnerEmailContent(validated.data!, '2026-12-15T05:00:00.000Z');
  assert.match(email.subject, /\[RHportfolio Order\] Premium Package \(\$380\)/);
  assert.ok(email.text.includes('Live Admin Backend CMS to edit everything'));
  assert.ok(email.text.includes('MongoDB / SQL + Firebase Auth RBAC'));
  assert.ok(!email.html.includes('<script>'));
  assert.ok(email.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('resolveSafeOwnerRecipients deduplicates owner emails, keeps primary recipient first, and respects env override', () => {
  const fromDefaults = resolveSafeOwnerRecipients(undefined, 'raqkibrony@gmail.com', [
    'raqkibrony@gmail.com',
    'ff01611165083@gmail.com',
  ]);
  assert.deepEqual(fromDefaults, ['raqkibrony@gmail.com', 'ff01611165083@gmail.com']);

  const evenIfCmsDiffers = resolveSafeOwnerRecipients(undefined, 'other@example.com', [
    'raqkibrony@gmail.com',
    'ff01611165083@gmail.com',
  ]);
  assert.equal(evenIfCmsDiffers[0], 'raqkibrony@gmail.com');
  assert.ok(evenIfCmsDiffers.includes('other@example.com'));

  const fromEnv = resolveSafeOwnerRecipients('custom@example.com, bad-email', 'raqkibrony@gmail.com', [
    'ff01611165083@gmail.com',
  ]);
  assert.deepEqual(fromEnv, ['custom@example.com']);

  const withPhone = validateNotifyPayload({
    name: 'Karim Ahmed',
    email: 'karim@example.com',
    phone: '+880 1711-000000 <b>hi</b>',
    service: 'Custom WordPress Website Design',
    budget: 'Basic Package ($80)',
    message: 'Need a business website with fast loading speed.',
  });
  assert.equal(withPhone.valid, true);
  const phoneEmail = buildOwnerEmailContent(withPhone.data!, '2026-12-16T00:00:00.000Z');
  assert.ok(phoneEmail.text.includes('+880 1711-000000'));
  assert.ok(phoneEmail.html.includes('&lt;b&gt;hi&lt;/b&gt;'));

  const mailto = buildMailtoFallbackUrl('raqkibrony@gmail.com', 'Order Subject', 'Order Body');
  assert.ok(mailto.startsWith('mailto:raqkibrony@gmail.com?subject=Order%20Subject'));

  const gmail = buildGmailComposeUrl('raqkibrony@gmail.com', 'Order Subject', 'Order Body');
  assert.ok(gmail.startsWith('https://mail.google.com/mail/?'));
  assert.ok(gmail.includes('to=raqkibrony%40gmail.com'));
  assert.ok(gmail.includes('su=Order+Subject'));
});
