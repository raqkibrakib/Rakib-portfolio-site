import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILT_IN_EMAIL_TEMPLATES,
  buildBrandedBulkEmailHtml,
  buildGmailBccFallbackUrl,
  buildMailtoBccFallbackUrl,
  exportRecipientsToCsv,
  neutralizeCsvCell,
  parseBulkRecipients,
  renderEmailTemplate,
  validateBulkEmailCampaign,
} from './bulkEmail.ts';

test('parseBulkRecipients handles plain, angle-bracket, CSV rows, duplicates, and invalid entries', () => {
  const input = [
    'Name,Email,Service,Budget',
    'Alex Morgan <alex@example.com>',
    'alex@example.com',
    'Sara Khan, sara@brand.co, WooCommerce Store, $180',
    'one@test.org, two@test.org',
    'not-an-email',
  ].join('\n');

  const result = parseBulkRecipients(input, ['existing@domain.com'], 'csv');
  assert.equal(result.added.length, 4);
  assert.equal(result.added[0].name, 'Alex Morgan');
  assert.equal(result.added[0].email, 'alex@example.com');
  assert.equal(result.added[1].name, 'Sara Khan');
  assert.equal(result.added[1].service, 'WooCommerce Store');
  assert.equal(result.added[1].budget, '$180');
  assert.deepEqual(result.duplicates, ['alex@example.com']);
  assert.deepEqual(result.invalid, ['not-an-email']);
});

test('renderEmailTemplate replaces all merge variables cleanly with fallbacks', () => {
  const rendered = renderEmailTemplate('Hi {{first_name}} ({{name}}), re: {{service}} [{{budget}}] <{{email}}>', {
    name: 'Elena Lindqvist',
    email: 'elena@bistro.ca',
    service: 'Restaurant Site',
    budget: '$220',
  });
  assert.equal(
    rendered,
    'Hi Elena (Elena Lindqvist), re: Restaurant Site [$220] <elena@bistro.ca>'
  );

  const fallback = renderEmailTemplate('Hi {{first_name}}, about {{service}}', {});
  assert.equal(fallback, 'Hi there, about your website project');
});

test('buildBrandedBulkEmailHtml escapes HTML injection tags safely', () => {
  const html = buildBrandedBulkEmailHtml({
    subject: '<b>Offer</b>',
    bodyText: 'Hello <script>alert(1)</script>\n\nSecond line',
    senderName: 'Rakib',
    replyTo: 'raqkibrony@gmail.com',
  });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('&lt;b&gt;Offer&lt;/b&gt;'));
});

test('validateBulkEmailCampaign enforces recipient count, subject, body, and reply-to', () => {
  assert.equal(
    validateBulkEmailCampaign({
      subject: 'Hello',
      body: 'Valid email message body here.',
      replyTo: 'owner@example.com',
      recipients: [],
    }).valid,
    false
  );

  assert.equal(
    validateBulkEmailCampaign({
      subject: 'Hi',
      body: 'Valid email message body here.',
      replyTo: 'owner@example.com',
      recipients: [{ email: 'client@example.com' }],
    }).valid,
    false
  );

  const tooMany = Array.from({ length: 51 }, (_, i) => ({ email: `u${i}@example.com` }));
  assert.equal(
    validateBulkEmailCampaign({
      subject: 'Monthly Update',
      body: 'This is a valid email body message.',
      replyTo: 'owner@example.com',
      recipients: tooMany,
    }).valid,
    false
  );

  assert.equal(
    validateBulkEmailCampaign({
      subject: 'Proposal Ready',
      body: 'Hi Alex, your website proposal is ready to review.',
      replyTo: 'raqkibrony@gmail.com',
      recipients: [{ email: 'alex@example.com' }],
    }).valid,
    true
  );
});

test('buildGmailBccFallbackUrl and buildMailtoBccFallbackUrl use BCC and dedupe emails', () => {
  const gmailUrl = buildGmailBccFallbackUrl(
    ['a@example.com', 'A@example.com', 'b@example.com'],
    'Project Update',
    'Hello team'
  );
  assert.ok(gmailUrl.startsWith('https://mail.google.com/mail/?'));
  assert.ok(gmailUrl.includes('bcc=a%40example.com%2Cb%40example.com'));

  const mailtoUrl = buildMailtoBccFallbackUrl(['a@example.com'], 'Hi', 'Body');
  assert.ok(mailtoUrl.startsWith('mailto:?bcc=a%40example.com'));
});

test('exportRecipientsToCsv neutralizes spreadsheet formula injection', () => {
  assert.equal(neutralizeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  const csv = exportRecipientsToCsv([
    {
      id: '1',
      name: '+Danger',
      email: 'client@example.com',
      service: 'Landing Page',
      source: 'csv',
      selected: true,
    },
  ]);
  assert.ok(csv.includes(`"'+Danger"`));
  assert.ok(BUILT_IN_EMAIL_TEMPLATES.length >= 5);
});
