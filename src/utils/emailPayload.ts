export type EmailPackageTierKey = 'basic' | 'standard' | 'premium';

export interface SelectedPackageSnapshot {
  gigId: string;
  gigTitle: string;
  tierKey: EmailPackageTierKey;
  tierLabel: string;
  headline: string;
  price: number;
  deliveryDays: number;
  revisions: string;
  summary: string;
  included: string[];
  fiverrUrl: string;
}

export const PRIMARY_ORDER_EMAIL = 'raqkibrony@gmail.com';

export interface InquiryNotifyRequest {
  name: string;
  email: string;
  phone?: string;
  service: string;
  budget: string;
  message: string;
  language?: 'en' | 'bn';
  packageDetails?: SelectedPackageSnapshot | null;
}

export interface ValidatedNotifyResult {
  valid: boolean;
  error?: string;
  data?: InquiryNotifyRequest;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanBoundedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizePackageSnapshot(raw: unknown): SelectedPackageSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const gigTitle = cleanBoundedString(obj.gigTitle, 160);
  const tierLabel = cleanBoundedString(obj.tierLabel, 60);
  if (!gigTitle || !tierLabel) return null;

  const rawTierKey = cleanBoundedString(obj.tierKey, 20).toLowerCase();
  const tierKey: EmailPackageTierKey =
    rawTierKey === 'standard' || rawTierKey === 'premium' ? rawTierKey : 'basic';

  const priceNum = typeof obj.price === 'number' && Number.isFinite(obj.price) ? obj.price : 0;
  const daysNum =
    typeof obj.deliveryDays === 'number' && Number.isFinite(obj.deliveryDays)
      ? obj.deliveryDays
      : 3;

  const includedRaw = Array.isArray(obj.included) ? obj.included : [];
  const included = includedRaw
    .map((item) => cleanBoundedString(item, 180))
    .filter((item) => item.length > 0)
    .slice(0, 20);

  const fiverrCandidate = cleanBoundedString(obj.fiverrUrl, 400);

  return {
    gigId: cleanBoundedString(obj.gigId, 80) || 'package',
    gigTitle,
    tierKey,
    tierLabel,
    headline: cleanBoundedString(obj.headline, 120),
    price: Math.max(0, Math.min(100000, Math.round(priceNum))),
    deliveryDays: Math.max(1, Math.min(180, Math.round(daysNum))),
    revisions: cleanBoundedString(obj.revisions, 80) || 'Unlimited Revisions',
    summary: cleanBoundedString(obj.summary, 600),
    included,
    fiverrUrl: isSafeHttpUrl(fiverrCandidate) ? fiverrCandidate : '',
  };
}

export function validateNotifyPayload(rawBody: unknown): ValidatedNotifyResult {
  if (!rawBody || typeof rawBody !== 'object') {
    return { valid: false, error: 'Invalid request body.' };
  }

  const body = rawBody as Record<string, unknown>;
  const name = cleanBoundedString(body.name, 100);
  const email = cleanBoundedString(body.email, 160);
  const phone = cleanBoundedString(body.phone, 40);
  const service = cleanBoundedString(body.service, 140);
  const budget = cleanBoundedString(body.budget, 120);
  const message = cleanBoundedString(body.message, 2000);
  const language: 'en' | 'bn' = body.language === 'bn' ? 'bn' : 'en';

  if (name.length < 2) {
    return { valid: false, error: 'Client name must be at least 2 characters.' };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { valid: false, error: 'A valid client email address is required.' };
  }
  if (service.length < 2) {
    return { valid: false, error: 'Selected service title is required.' };
  }
  if (message.length < 10) {
    return { valid: false, error: 'Project message must be at least 10 characters.' };
  }

  const packageDetails = sanitizePackageSnapshot(body.packageDetails);

  return {
    valid: true,
    data: {
      name,
      email,
      ...(phone ? { phone } : {}),
      service,
      budget: budget || 'Not specified',
      message,
      language,
      packageDetails,
    },
  };
}

export function resolveSafeOwnerRecipients(
  envOverride: string | undefined,
  cmsEmail: string | undefined,
  defaultOwnerEmails: string[]
): string[] {
  const candidates: string[] = [];

  if (envOverride && envOverride.trim().length > 0) {
    for (const part of envOverride.split(',')) {
      const trimmed = part.trim();
      if (EMAIL_PATTERN.test(trimmed)) {
        candidates.push(trimmed);
      }
    }
  } else {
    for (const fallback of defaultOwnerEmails) {
      const trimmed = fallback.trim();
      if (EMAIL_PATTERN.test(trimmed)) {
        candidates.push(trimmed);
      }
    }
    if (cmsEmail && EMAIL_PATTERN.test(cmsEmail.trim())) {
      candidates.push(cmsEmail.trim());
    }
  }

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const addr of candidates) {
    const key = addr.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(addr);
    }
  }
  return unique;
}

export function buildOwnerEmailContent(
  payload: InquiryNotifyRequest,
  submittedAtIso = new Date().toISOString()
): { subject: string; text: string; html: string } {
  const pkg = payload.packageDetails;

  const subject = pkg
    ? `[RHportfolio Order] ${pkg.tierLabel} Package ($${pkg.price}) — ${pkg.gigTitle}`
    : `[RHportfolio] New Project Inquiry: ${payload.service} (${payload.budget})`;

  const deliverablesLines =
    pkg && pkg.included.length > 0
      ? pkg.included.map((item, idx) => `  ${idx + 1}. ${item}`).join('\n')
      : '  - Standard scope as described in client notes';

  const packageTextBlock = pkg
    ? [
        'SELECTED PACKAGE DETAILS',
        '------------------------',
        `Package Category : ${pkg.gigTitle}`,
        `Selected Tier    : ${pkg.tierLabel}${pkg.headline ? ` (${pkg.headline})` : ''}`,
        `Package Price    : $${pkg.price}`,
        `Delivery Time    : ${pkg.deliveryDays} day(s)`,
        `Revisions        : ${pkg.revisions}`,
        pkg.summary ? `Package Summary  : ${pkg.summary}` : '',
        'Included Features:',
        deliverablesLines,
        pkg.fiverrUrl ? `Fiverr Gig Link  : ${pkg.fiverrUrl}` : '',
        '',
      ]
        .filter((line) => line !== '')
        .join('\n')
    : '';

  const text = [
    pkg ? 'DIRECT PACKAGE ORDER — RHPORTFOLIO' : 'NEW CLIENT ORDER / INQUIRY — RHPORTFOLIO',
    '========================================',
    '',
    'CLIENT INFORMATION',
    '------------------',
    `Client Name      : ${payload.name}`,
    `Client Email     : ${payload.email}`,
    ...(payload.phone ? [`Client Phone/WA  : ${payload.phone}`] : []),
    `Service Needed   : ${payload.service}`,
    `Budget / Tier    : ${payload.budget}`,
    `Preferred Lang   : ${payload.language === 'bn' ? 'Bangla (বাংলা)' : 'English'}`,
    `Submitted At     : ${submittedAtIso}`,
    '',
    packageTextBlock,
    'CLIENT PROJECT DETAILS / NOTES',
    '------------------------------',
    payload.message,
    '',
  ]
    .filter((section, i, arr) => !(section === '' && arr[i - 1] === ''))
    .join('\n');

  const packageHtmlSection = pkg
    ? `
      <div style="margin-top:20px;border:1px solid #f4c2d7;border-radius:12px;overflow:hidden;background:#ffffff;">
        <div style="background:#e21b70;color:#ffffff;padding:12px 18px;font-weight:700;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;">
          Selected Package: ${escapeHtml(pkg.tierLabel)} — $${escapeHtml(String(pkg.price))}
        </div>
        <div style="padding:18px;">
          <p style="margin:0 0 6px;font-size:16px;font-weight:700;color:#0f172a;">
            ${escapeHtml(pkg.gigTitle)}
          </p>
          ${
            pkg.headline
              ? `<p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#c4145f;text-transform:uppercase;letter-spacing:0.04em;">${escapeHtml(pkg.headline)}</p>`
              : ''
          }
          ${
            pkg.summary
              ? `<p style="margin:0 0 12px;font-size:14px;color:#475569;line-height:1.5;">${escapeHtml(pkg.summary)}</p>`
              : ''
          }
          <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:13px;color:#334155;">
            <tr>
              <td style="padding:6px 0;border-bottom:1px solid #e2e8f0;font-weight:600;">Price</td>
              <td style="padding:6px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a;">$${escapeHtml(String(pkg.price))}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;border-bottom:1px solid #e2e8f0;font-weight:600;">Delivery</td>
              <td style="padding:6px 0;border-bottom:1px solid #e2e8f0;text-align:right;">${escapeHtml(String(pkg.deliveryDays))} day(s)</td>
            </tr>
            <tr>
              <td style="padding:6px 0;border-bottom:1px solid #e2e8f0;font-weight:600;">Revisions</td>
              <td style="padding:6px 0;border-bottom:1px solid #e2e8f0;text-align:right;">${escapeHtml(pkg.revisions)}</td>
            </tr>
          </table>
          ${
            pkg.included.length > 0
              ? `<p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;">Included Deliverables</p>
                 <ul style="margin:0;padding-left:18px;font-size:13px;color:#1e293b;line-height:1.6;">
                   ${pkg.included.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
                 </ul>`
              : ''
          }
        </div>
      </div>`
    : '';

  const html = `
  <div style="font-family:'DM Sans',Arial,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
      <div style="background:#0f172a;color:#ffffff;padding:20px 24px;border-bottom:3px solid #e21b70;">
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#ff7ab3;">
          RHportfolio · New Client Package Inquiry
        </p>
        <h1 style="margin:6px 0 0;font-size:20px;font-weight:700;color:#ffffff;">
          ${escapeHtml(payload.name)} requested ${escapeHtml(payload.service)}
        </h1>
      </div>
      <div style="padding:22px 24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#334155;">
          <tr>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-weight:600;width:150px;">Client Name</td>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;color:#0f172a;font-weight:600;">${escapeHtml(payload.name)}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Client Email</td>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;"><a href="mailto:${escapeHtml(payload.email)}" style="color:#e21b70;font-weight:600;">${escapeHtml(payload.email)}</a></td>
          </tr>
          ${
            payload.phone
              ? `<tr>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Phone / WhatsApp</td>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;color:#0f172a;font-weight:600;">${escapeHtml(payload.phone)}</td>
          </tr>`
              : ''
          }
          <tr>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Service Needed</td>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;">${escapeHtml(payload.service)}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Estimated Budget</td>
            <td style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-weight:700;color:#c4145f;">${escapeHtml(payload.budget)}</td>
          </tr>
        </table>
        ${packageHtmlSection}
        <div style="margin-top:20px;padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;">
            Project Details
          </p>
          <p style="margin:0;font-size:14px;color:#1e293b;line-height:1.6;white-space:pre-line;">${escapeHtml(payload.message)}</p>
        </div>
        <p style="margin:18px 0 0;font-size:12px;color:#64748b;">
          Reply directly to this email to contact ${escapeHtml(payload.name)} (${escapeHtml(payload.email)}).
        </p>
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}

export function buildMailtoFallbackUrl(
  ownerEmail: string,
  subject: string,
  bodyText: string
): string {
  const safeTarget = EMAIL_PATTERN.test(ownerEmail.trim()) ? ownerEmail.trim() : '';
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
  return `mailto:${safeTarget}?${query}`;
}

export function buildGmailComposeUrl(
  ownerEmail: string,
  subject: string,
  bodyText: string
): string {
  const safeTarget = EMAIL_PATTERN.test(ownerEmail.trim()) ? ownerEmail.trim() : '';
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: safeTarget,
    su: subject,
    body: bodyText.slice(0, 1800),
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

