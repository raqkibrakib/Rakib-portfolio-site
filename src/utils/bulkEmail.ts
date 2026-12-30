import { escapeHtml } from './emailPayload.ts';

export type RecipientSource = 'inquiry' | 'csv' | 'manual';

export interface BulkEmailRecipient {
  id: string;
  email: string;
  name: string;
  service?: string;
  budget?: string;
  source: RecipientSource;
  selected: boolean;
}

export interface ParsedRecipientsResult {
  added: BulkEmailRecipient[];
  duplicates: string[];
  invalid: string[];
}

export interface BulkEmailTemplate {
  id: string;
  name: string;
  category: 'Follow-Up' | 'Proposal' | 'Handover' | 'Promo' | 'Bangla' | 'Custom';
  subject: string;
  body: string;
  isBuiltIn?: boolean;
}

export interface BulkEmailDeliveryResult {
  email: string;
  name: string;
  status: 'sent' | 'failed' | 'pending_manual';
  error?: string;
}

export interface BulkEmailCampaignRecord {
  id: string;
  subject: string;
  body: string;
  senderName: string;
  replyTo: string;
  provider: string;
  totalCount: number;
  sentCount: number;
  failedCount: number;
  results: BulkEmailDeliveryResult[];
  createdAt: string;
  createdBy?: string;
}

export const MAX_BULK_RECIPIENTS_PER_BATCH = 50;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MERGE_TAGS: { token: string; label: string; sample: string }[] = [
  { token: '{{name}}', label: 'Full Name', sample: 'Alex Morgan' },
  { token: '{{first_name}}', label: 'First Name', sample: 'Alex' },
  { token: '{{email}}', label: 'Email', sample: 'alex@example.com' },
  { token: '{{service}}', label: 'Service', sample: 'WooCommerce Store' },
  { token: '{{budget}}', label: 'Budget', sample: '$120' },
];

export const BUILT_IN_EMAIL_TEMPLATES: BulkEmailTemplate[] = [
  {
    id: 'tpl-project-followup',
    name: 'Project Inquiry Follow-Up',
    category: 'Follow-Up',
    isBuiltIn: true,
    subject: 'Quick follow-up on your {{service}} inquiry, {{first_name}}',
    body: `Hi {{first_name}},

Thank you for reaching out about {{service}}. I wanted to follow up and see if you are ready to move forward or have any questions about the scope, timeline, or deliverables.

If you already have reference sites, Figma/PSD files, or your target launch date ready, simply reply to this email and I will prepare a clear action plan for you within a few hours.

Best regards,
Rakib Hossain
WordPress & Full-Stack Web Developer
https://www.fiverr.com/s/WeovgYd`,
  },
  {
    id: 'tpl-proposal-ready',
    name: 'Proposal & Custom Quote Ready',
    category: 'Proposal',
    isBuiltIn: true,
    subject: 'Custom proposal for {{service}} ({{budget}})',
    body: `Hi {{first_name}},

Based on your inquiry for {{service}} (estimated budget: {{budget}}), here is how I can deliver a fast, mobile-first result for your business:

• Clean, responsive design tailored to your brand
• 95+ Google PageSpeed & on-page SEO setup
• Unlimited revisions during the build + live staging link
• 14 days of free post-launch support & easy editing walkthrough

Would you like to get started via Fiverr or direct milestone? Reply to this email and I will send the exact milestone schedule right away.

Best regards,
Rakib Hossain`,
  },
  {
    id: 'tpl-launch-handover',
    name: 'Website Launch & Support Check-In',
    category: 'Handover',
    isBuiltIn: true,
    subject: 'How is your website performing, {{first_name}}?',
    body: `Hi {{first_name}},

I hope your {{service}} website is performing great and bringing in strong inquiries!

Just checking in to make sure everything is running smoothly after launch. If you need any quick edits, speed checks, plugin updates, or new landing pages added, feel free to reply directly to this email anytime.

Also, if you enjoyed working together, an honest review always means a lot for my small studio.

Warm regards,
Rakib Hossain`,
  },
  {
    id: 'tpl-speed-redesign-offer',
    name: 'Redesign & 95+ Speed Boost Offer',
    category: 'Promo',
    isBuiltIn: true,
    subject: 'Free PageSpeed audit & redesign plan for your site, {{first_name}}',
    body: `Hi {{first_name}},

A slow mobile website can quietly cost over half of potential customers. This month I am offering past inquiries and clients a complimentary PageSpeed audit plus a priority redesign slot:

• Move from 5–6s load time down to ~1s (WebP + caching + clean DOM)
• Modern mobile-first redesign in Elementor Pro or React/Next.js
• Conversion-focused layout & clear call-to-action flows

Reply "AUDIT" and share your site URL if you would like me to record a quick review for you.

Best regards,
Rakib Hossain`,
  },
  {
    id: 'tpl-bangla-followup',
    name: 'বাংলা ফলো-আপ ও অফার',
    category: 'Bangla',
    isBuiltIn: true,
    subject: '{{first_name}}, আপনার {{service}} প্রজেক্টের আপডেট',
    body: `আসসালামু আলাইকুম {{first_name}},

আশা করি ভালো আছেন। আপনার {{service}} প্রজেক্টের বিষয়ে খোঁজ নেওয়ার জন্য ইমেইল করছি। আপনি যদি এখনো ওয়েবসাইটটি শুরু করতে চান বা ডিজাইন, দাম ও সময় সম্পর্কে কোনো প্রশ্ন থাকে, সরাসরি এই ইমেইলে রিপ্লাই দিন অথবা WhatsApp-এ মেসেজ করুন।

প্রতিটি ওয়েবসাইটে থাকছে:
• মোবাইল ও ডেস্কটপ ১০০% রেসপন্সিভ ডিজাইন
• ৯৫+ Google PageSpeed ও SEO ফ্রেন্ডলি সেটআপ
• আনলিমিটেড রিভিশন এবং ১৪ দিনের ফ্রি সাপোর্ট

ধন্যবাদ,
রাকিব হোসেন
WhatsApp: +880 1611-165083`,
  },
];

function cleanRecipientText(value: string, maxLen: number): string {
  return value.replace(/[\r\n<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function makeRecipientId(email: string): string {
  return `rcp_${email.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 48)}`;
}

export function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Client';
  const cleaned = local
    .replace(/[._+-]+/g, ' ')
    .replace(/\d+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Client';
  return cleaned
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'there';
  return trimmed.split(/\s+/)[0] || 'there';
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function parseBulkRecipients(
  rawText: string,
  existingEmails: Iterable<string> = [],
  source: RecipientSource = 'manual'
): ParsedRecipientsResult {
  const seen = new Set<string>();
  for (const existing of existingEmails) {
    seen.add(normalizeEmail(existing));
  }

  const added: BulkEmailRecipient[] = [];
  const duplicates: string[] = [];
  const invalid: string[] = [];

  if (!rawText || !rawText.trim()) {
    return { added, duplicates, invalid };
  }

  const lines = rawText.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Skip obvious CSV header row
    if (/^(name|full\s*name|client|email|e-mail)\s*[,;\t]/i.test(line) && !line.includes('@')) {
      continue;
    }

    // Handle lines with Angle brackets: "Alex Morgan <alex@example.com>" (possibly comma-separated)
    if (line.includes('<') && line.includes('>')) {
      const parts = line.split(/[;,]+/);
      for (const part of parts) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        const match = trimmed.match(/^(.*?)<([^>]+)>$/);
        if (match) {
          const email = normalizeEmail(match[2]);
          const name = cleanRecipientText(match[1].replace(/^["']|["']$/g, ''), 100) || deriveNameFromEmail(email);
          if (!EMAIL_REGEX.test(email)) {
            invalid.push(trimmed.slice(0, 120));
            continue;
          }
          if (seen.has(email)) {
            duplicates.push(email);
            continue;
          }
          seen.add(email);
          added.push({
            id: makeRecipientId(email),
            email,
            name,
            source,
            selected: true,
          });
        } else {
          invalid.push(trimmed.slice(0, 120));
        }
      }
      continue;
    }

    // Handle structured CSV row with email + optional name/service/budget
    const csvTokens = line
      .split(/[,;\t]+/)
      .map((t) => t.trim().replace(/^["']|["']$/g, ''))
      .filter((t) => t.length > 0);

    if (csvTokens.length === 0) continue;

    // Check if the line is just a list of emails (e.g. "a@x.com, b@y.com, c@z.com")
    const emailTokensCount = csvTokens.filter((t) => EMAIL_REGEX.test(normalizeEmail(t))).length;
    if (emailTokensCount === csvTokens.length || (emailTokensCount >= 2 && csvTokens.length === emailTokensCount)) {
      for (const token of csvTokens) {
        const email = normalizeEmail(token);
        if (seen.has(email)) {
          duplicates.push(email);
          continue;
        }
        seen.add(email);
        added.push({
          id: makeRecipientId(email),
          email,
          name: deriveNameFromEmail(email),
          source,
          selected: true,
        });
      }
      continue;
    }

    // Otherwise find the first email column and treat adjacent non-email fields as metadata
    const emailIdx = csvTokens.findIndex((t) => t.includes('@'));
    if (emailIdx === -1) {
      invalid.push(line.slice(0, 120));
      continue;
    }

    // If multiple valid emails appear in one line with some bad tokens, handle individually
    if (emailTokensCount > 1) {
      for (const token of csvTokens) {
        const email = normalizeEmail(token);
        if (!EMAIL_REGEX.test(email)) {
          invalid.push(token.slice(0, 120));
          continue;
        }
        if (seen.has(email)) {
          duplicates.push(email);
          continue;
        }
        seen.add(email);
        added.push({
          id: makeRecipientId(email),
          email,
          name: deriveNameFromEmail(email),
          source,
          selected: true,
        });
      }
      continue;
    }

    const email = normalizeEmail(csvTokens[emailIdx]);
    if (!EMAIL_REGEX.test(email)) {
      invalid.push(line.slice(0, 120));
      continue;
    }
    if (seen.has(email)) {
      duplicates.push(email);
      continue;
    }

    const otherTokens = csvTokens.filter((_, idx) => idx !== emailIdx);
    const name = cleanRecipientText(otherTokens[0] || '', 100) || deriveNameFromEmail(email);
    const service = cleanRecipientText(otherTokens[1] || '', 120) || undefined;
    const budget = cleanRecipientText(otherTokens[2] || '', 80) || undefined;

    seen.add(email);
    added.push({
      id: makeRecipientId(email),
      email,
      name,
      service,
      budget,
      source,
      selected: true,
    });
  }

  return { added, duplicates, invalid };
}

export function renderEmailTemplate(
  template: string,
  recipient: { name?: string; email?: string; service?: string; budget?: string }
): string {
  const safeName = (recipient.name || '').trim() || 'there';
  const safeFirstName = getFirstName(safeName);
  const safeEmail = (recipient.email || '').trim();
  const safeService = (recipient.service || '').trim() || 'your website project';
  const safeBudget = (recipient.budget || '').trim() || 'custom quote';

  return template
    .replace(/\{\{\s*name\s*\}\}/gi, safeName)
    .replace(/\{\{\s*first_name\s*\}\}/gi, safeFirstName)
    .replace(/\{\{\s*email\s*\}\}/gi, safeEmail)
    .replace(/\{\{\s*service\s*\}\}/gi, safeService)
    .replace(/\{\{\s*budget\s*\}\}/gi, safeBudget);
}

export function buildBrandedBulkEmailHtml(params: {
  subject: string;
  bodyText: string;
  senderName: string;
  replyTo: string;
  portfolioUrl?: string;
}): string {
  const paragraphs = params.bodyText
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map(
      (block) =>
        `<p style="margin:0 0 14px;font-size:14px;line-height:1.68;color:#1e293b;white-space:pre-line;">${escapeHtml(block)}</p>`
    )
    .join('');

  const safeSender = escapeHtml(params.senderName || 'Rakib Hossain');
  const safeReplyTo = escapeHtml(params.replyTo || 'raqkibrony@gmail.com');
  const safeTitle = escapeHtml(params.subject);

  return `<div style="font-family:'DM Sans',Arial,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
    <div style="background:#0f172a;padding:20px 24px;border-bottom:3px solid #e21b70;">
      <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#ff7ab3;">
        ${safeSender} · RHportfolio
      </p>
      <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;line-height:1.35;color:#ffffff;">
        ${safeTitle}
      </h1>
    </div>
    <div style="padding:24px;">
      ${paragraphs}
    </div>
    <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;line-height:1.5;">
      Sent by <strong style="color:#0f172a;">${safeSender}</strong> · Reply directly to
      <a href="mailto:${safeReplyTo}" style="color:#e21b70;font-weight:600;text-decoration:none;">${safeReplyTo}</a>
      ${
        params.portfolioUrl && /^https?:\/\//i.test(params.portfolioUrl)
          ? ` · <a href="${escapeHtml(params.portfolioUrl)}" style="color:#e21b70;font-weight:600;text-decoration:none;">Visit Portfolio</a>`
          : ''
      }
    </div>
  </div>
</div>`;
}

export interface BulkCampaignValidationResult {
  valid: boolean;
  error?: string;
}

export function validateBulkEmailCampaign(input: {
  subject: string;
  body: string;
  replyTo: string;
  recipients: Array<{ email: string }>;
}): BulkCampaignValidationResult {
  const subject = input.subject.trim();
  const body = input.body.trim();
  const replyTo = input.replyTo.trim();

  if (input.recipients.length === 0) {
    return { valid: false, error: 'Select at least 1 client recipient before sending.' };
  }
  if (input.recipients.length > MAX_BULK_RECIPIENTS_PER_BATCH) {
    return {
      valid: false,
      error: `For safe deliverability, send up to ${MAX_BULK_RECIPIENTS_PER_BATCH} recipients per batch.`,
    };
  }
  for (const r of input.recipients) {
    if (!EMAIL_REGEX.test(normalizeEmail(r.email))) {
      return { valid: false, error: `Invalid recipient email address: ${r.email}` };
    }
  }
  if (subject.length < 3 || subject.length > 180) {
    return { valid: false, error: 'Email subject must be between 3 and 180 characters.' };
  }
  if (body.length < 10 || body.length > 8000) {
    return { valid: false, error: 'Email message must be between 10 and 8,000 characters.' };
  }
  if (!EMAIL_REGEX.test(replyTo)) {
    return { valid: false, error: 'Enter a valid Reply-To email address.' };
  }

  return { valid: true };
}

export function buildGmailBccFallbackUrl(
  emails: string[],
  subject: string,
  body: string
): string {
  const validEmails = Array.from(
    new Set(emails.map(normalizeEmail).filter((e) => EMAIL_REGEX.test(e)))
  ).slice(0, 50);
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    bcc: validEmails.join(','),
    su: subject.slice(0, 180),
    body: body.slice(0, 1800),
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function buildMailtoBccFallbackUrl(
  emails: string[],
  subject: string,
  body: string
): string {
  const validEmails = Array.from(
    new Set(emails.map(normalizeEmail).filter((e) => EMAIL_REGEX.test(e)))
  ).slice(0, 50);
  return `mailto:?bcc=${encodeURIComponent(validEmails.join(','))}&subject=${encodeURIComponent(
    subject.slice(0, 180)
  )}&body=${encodeURIComponent(body.slice(0, 1500))}`;
}

export function neutralizeCsvCell(value: string): string {
  const str = String(value ?? '');
  const trimmed = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = trimmed.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportRecipientsToCsv(recipients: BulkEmailRecipient[]): string {
  const header = ['Name', 'Email', 'Service', 'Budget', 'Source'].map(neutralizeCsvCell).join(',');
  const rows = recipients.map((r) =>
    [r.name, r.email, r.service || '', r.budget || '', r.source].map(neutralizeCsvCell).join(',')
  );
  return [header, ...rows].join('\r\n');
}

export function formatCampaignReportCsv(campaign: BulkEmailCampaignRecord): string {
  const header = ['Campaign Subject', 'Sent At', 'Provider', 'Name', 'Email', 'Status', 'Error']
    .map(neutralizeCsvCell)
    .join(',');
  const rows = campaign.results.map((r) =>
    [
      campaign.subject,
      campaign.createdAt,
      campaign.provider,
      r.name,
      r.email,
      r.status,
      r.error || '',
    ]
      .map(neutralizeCsvCell)
      .join(',')
  );
  return [header, ...rows].join('\r\n');
}
