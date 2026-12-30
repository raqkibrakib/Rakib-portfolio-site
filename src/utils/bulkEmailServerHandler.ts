import {
  BulkEmailDeliveryResult,
  MAX_BULK_RECIPIENTS_PER_BATCH,
  buildBrandedBulkEmailHtml,
  buildGmailBccFallbackUrl,
  buildMailtoBccFallbackUrl,
  normalizeEmail,
  renderEmailTemplate,
  validateBulkEmailCampaign,
} from './bulkEmail.ts';
import {
  getBrevoKeyWarning,
  getOutboundEmailProvider,
  sanitizeProviderError,
  sendOutboundEmail,
} from './inquiryServerHandler.ts';
import { verifyAdminBearerToken } from './uploadServerHandler.ts';

interface BulkRateBucket {
  emailsSent: number;
  resetAt: number;
}

const adminRateBuckets = new Map<string, BulkRateBucket>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_EMAILS_PER_WINDOW = 120;

function checkAndConsumeBulkQuota(uid: string, count: number): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const bucket = adminRateBuckets.get(uid);
  if (!bucket || bucket.resetAt <= now) {
    if (count > MAX_EMAILS_PER_WINDOW) {
      return { allowed: false, remaining: MAX_EMAILS_PER_WINDOW };
    }
    adminRateBuckets.set(uid, { emailsSent: count, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, remaining: MAX_EMAILS_PER_WINDOW - count };
  }
  if (bucket.emailsSent + count > MAX_EMAILS_PER_WINDOW) {
    return { allowed: false, remaining: Math.max(0, MAX_EMAILS_PER_WINDOW - bucket.emailsSent) };
  }
  bucket.emailsSent += count;
  return { allowed: true, remaining: MAX_EMAILS_PER_WINDOW - bucket.emailsSent };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function processBulkEmailStatusRequest(params: {
  authHeader?: string;
}): Promise<{ statusCode: number; payload: Record<string, unknown> }> {
  const auth = await verifyAdminBearerToken(params.authHeader);
  if (!auth.ok) {
    return {
      statusCode: 401,
      payload: { ok: false, error: auth.error || 'Admin sign-in is required.' },
    };
  }

  const provider = getOutboundEmailProvider();
  return {
    statusCode: 200,
    payload: {
      ok: true,
      configured: provider !== 'unconfigured',
      outboundReady: provider !== 'unconfigured',
      provider,
      maxPerBatch: MAX_BULK_RECIPIENTS_PER_BATCH,
      keyWarning: provider === 'brevo' ? getBrevoKeyWarning() : null,
      senderConfigured: Boolean(
        process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || process.env.GMAIL_USER?.trim()
      ),
    },
  };
}

interface CleanRecipientInput {
  email: string;
  name: string;
  service?: string;
  budget?: string;
}

function sanitizeRecipientsList(raw: unknown): CleanRecipientInput[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: CleanRecipientInput[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const email = typeof obj.email === 'string' ? normalizeEmail(obj.email) : '';
    if (!email || seen.has(email)) continue;
    seen.add(email);
    clean.push({
      email,
      name:
        typeof obj.name === 'string'
          ? obj.name.replace(/[\r\n<>]+/g, ' ').trim().slice(0, 100) || 'Client'
          : 'Client',
      service:
        typeof obj.service === 'string'
          ? obj.service.replace(/[\r\n]+/g, ' ').trim().slice(0, 120) || undefined
          : undefined,
      budget:
        typeof obj.budget === 'string'
          ? obj.budget.replace(/[\r\n]+/g, ' ').trim().slice(0, 80) || undefined
          : undefined,
    });
  }

  return clean;
}

export async function processBulkEmailSendRequest(params: {
  authHeader?: string;
  body: unknown;
  deps?: {
    verifyAdmin?: typeof verifyAdminBearerToken;
    getProvider?: typeof getOutboundEmailProvider;
    sendEmail?: typeof sendOutboundEmail;
    delayMs?: number;
  };
}): Promise<{ statusCode: number; payload: Record<string, unknown> }> {
  const verifyAdmin = params.deps?.verifyAdmin ?? verifyAdminBearerToken;
  const getProvider = params.deps?.getProvider ?? getOutboundEmailProvider;
  const sendEmail = params.deps?.sendEmail ?? sendOutboundEmail;
  const delayMs = params.deps?.delayMs ?? 120;

  const auth = await verifyAdmin(params.authHeader);
  if (!auth.ok) {
    return {
      statusCode: 401,
      payload: { ok: false, error: auth.error || 'Only the verified portfolio owner can send bulk emails.' },
    };
  }

  if (!params.body || typeof params.body !== 'object') {
    return {
      statusCode: 400,
      payload: { ok: false, error: 'Invalid request payload.' },
    };
  }

  const bodyObj = params.body as Record<string, unknown>;
  const subject = typeof bodyObj.subject === 'string' ? bodyObj.subject.trim().slice(0, 180) : '';
  const body = typeof bodyObj.body === 'string' ? bodyObj.body.trim().slice(0, 8000) : '';
  const senderName =
    typeof bodyObj.senderName === 'string' && bodyObj.senderName.trim()
      ? bodyObj.senderName.replace(/["<>\r\n]+/g, '').trim().slice(0, 80)
      : 'Rakib Hossain';
  const replyTo =
    typeof bodyObj.replyTo === 'string' ? normalizeEmail(bodyObj.replyTo).slice(0, 160) : '';
  const portfolioUrl =
    typeof bodyObj.portfolioUrl === 'string' && /^https?:\/\//i.test(bodyObj.portfolioUrl.trim())
      ? bodyObj.portfolioUrl.trim().slice(0, 300)
      : undefined;
  const recipients = sanitizeRecipientsList(bodyObj.recipients);

  const validation = validateBulkEmailCampaign({ subject, body, replyTo, recipients });
  if (!validation.valid) {
    return {
      statusCode: 400,
      payload: { ok: false, error: validation.error || 'Invalid bulk email campaign.' },
    };
  }

  const quota = checkAndConsumeBulkQuota(auth.uid || 'owner', recipients.length);
  if (!quota.allowed) {
    return {
      statusCode: 429,
      payload: {
        ok: false,
        error: `Rate limit reached (${MAX_EMAILS_PER_WINDOW} emails per 15 min). Remaining quota: ${quota.remaining}.`,
      },
    };
  }

  const emailsOnly = recipients.map((r) => r.email);
  const genericSubject = renderEmailTemplate(subject, { name: 'there', service: 'your project' });
  const genericBody = renderEmailTemplate(body, { name: 'there', service: 'your project' });
  const gmailBccUrl = buildGmailBccFallbackUrl(emailsOnly, genericSubject, genericBody);
  const mailtoBccUrl = buildMailtoBccFallbackUrl(emailsOnly, genericSubject, genericBody);

  const provider = getProvider();
  if (provider === 'unconfigured') {
    const results: BulkEmailDeliveryResult[] = recipients.map((r) => ({
      email: r.email,
      name: r.name,
      status: 'pending_manual',
    }));
    return {
      statusCode: 200,
      payload: {
        ok: true,
        configured: false,
        provider,
        totalCount: recipients.length,
        sentCount: 0,
        failedCount: 0,
        results,
        gmailBccUrl,
        mailtoBccUrl,
      },
    };
  }

  const results: BulkEmailDeliveryResult[] = [];
  let sentCount = 0;
  let failedCount = 0;
  let usedProvider: string = provider;

  for (let i = 0; i < recipients.length; i += 1) {
    const recipient = recipients[i];
    const personalizedSubject = renderEmailTemplate(subject, recipient);
    const personalizedBody = renderEmailTemplate(body, recipient);
    const html = buildBrandedBulkEmailHtml({
      subject: personalizedSubject,
      bodyText: personalizedBody,
      senderName,
      replyTo,
      portfolioUrl,
    });

    try {
      const outcome = await sendEmail({
        to: [recipient.email],
        replyTo,
        replyToName: senderName,
        senderName,
        subject: personalizedSubject,
        text: personalizedBody,
        html,
      });
      usedProvider = outcome.provider;
      sentCount += 1;
      results.push({ email: recipient.email, name: recipient.name, status: 'sent' });
    } catch (err) {
      failedCount += 1;
      results.push({
        email: recipient.email,
        name: recipient.name,
        status: 'failed',
        error: sanitizeProviderError(err, provider),
      });
    }

    if (delayMs > 0 && i < recipients.length - 1) {
      await sleep(delayMs);
    }
  }

  return {
    statusCode: 200,
    payload: {
      ok: true,
      configured: true,
      provider: usedProvider,
      totalCount: recipients.length,
      sentCount,
      failedCount,
      results,
      gmailBccUrl,
      mailtoBccUrl,
    },
  };
}
