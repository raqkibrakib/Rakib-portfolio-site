import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import {
  PRIMARY_ORDER_EMAIL,
  buildGmailComposeUrl,
  buildMailtoFallbackUrl,
  buildOwnerEmailContent,
  resolveSafeOwnerRecipients,
  validateNotifyPayload,
} from './emailPayload.ts';

export const DEFAULT_OWNER_EMAILS = [PRIMARY_ORDER_EMAIL, 'ff01611165083@gmail.com'];

interface RateBucket {
  count: number;
  resetAt: number;
}

const ipRateLimits = new Map<string, RateBucket>();
let lastDeliveryError: string | null = null;
let cachedBrevoSenderEmail: string | null = null;

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 15;
  const current = ipRateLimits.get(ip);

  if (!current || current.resetAt <= now) {
    ipRateLimits.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }

  if (current.count >= maxRequests) {
    return true;
  }

  current.count += 1;
  return false;
}

export function resolveSmtpCreds(): { user: string; pass: string } | null {
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').trim();
  if (!pass) return null;
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || PRIMARY_ORDER_EMAIL).trim();
  if (!user) return null;
  return { user, pass };
}

export function hasSmtpCreds(): boolean {
  return Boolean(resolveSmtpCreds());
}

export function hasValidBrevoKey(): boolean {
  const key = process.env.BREVO_API_KEY?.trim() || '';
  return key.length > 0 && !key.startsWith('xsmtpsib-');
}

export function hasWeb3FormsKey(): boolean {
  return Boolean(process.env.WEB3FORMS_ACCESS_KEY?.trim());
}

export function getEmailProviderMode(): 'smtp' | 'brevo' | 'resend' | 'web3forms' | 'unconfigured' {
  const preferred = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (preferred === 'smtp' && hasSmtpCreds()) {
    return 'smtp';
  }
  if (preferred === 'web3forms' && hasWeb3FormsKey()) {
    return 'web3forms';
  }
  if (hasSmtpCreds() && !hasValidBrevoKey() && !process.env.RESEND_API_KEY?.trim() && !hasWeb3FormsKey()) {
    return 'smtp';
  }
  if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.trim().length > 0) {
    return 'brevo';
  }
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().length > 0) {
    return 'resend';
  }
  if (hasWeb3FormsKey()) {
    return 'web3forms';
  }
  if (hasSmtpCreds()) {
    return 'smtp';
  }
  return 'unconfigured';
}

export function getBrevoKeyWarning(): string | null {
  const key = process.env.BREVO_API_KEY?.trim() || '';
  if (!key) return null;
  if (key.startsWith('xsmtpsib-')) {
    return 'BREVO_API_KEY starts with xsmtpsib- (SMTP password). Replace it with an API Key starting with xkeysib- from Brevo -> SMTP & API -> API Keys.';
  }
  return null;
}

async function fetchLiveOwnerEmailFromSupabase(): Promise<string | undefined> {
  try {
    const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
    const supabaseKey = (
      process.env.SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      ''
    ).trim();
    if (!supabaseUrl || !supabaseKey) return undefined;

    const cleanBase = supabaseUrl.replace(/\/+$/, '');
    const url = `${cleanBase}/rest/v1/portfolio_config?id=eq.main&select=data`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await fetch(url, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      if (!response.ok) return undefined;
      const rows = (await response.json()) as Array<{
        data?: { contactInfo?: { email?: string } };
      }>;
      return rows?.[0]?.data?.contactInfo?.email;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return undefined;
  }
}

async function fetchLiveOwnerEmailFromFirestore(): Promise<string | undefined> {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return undefined;
    const fbConfig = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
    };
    if (!fbConfig.projectId || !fbConfig.firestoreDatabaseId) return undefined;

    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      fbConfig.projectId
    )}/databases/${encodeURIComponent(fbConfig.firestoreDatabaseId)}/documents/portfolio_config/main`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return undefined;
      const doc = (await response.json()) as {
        fields?: {
          contactInfo?: {
            mapValue?: {
              fields?: {
                email?: { stringValue?: string };
              };
            };
          };
        };
      };
      return doc.fields?.contactInfo?.mapValue?.fields?.email?.stringValue;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return undefined;
  }
}

export async function fetchLiveOwnerEmail(): Promise<string | undefined> {
  const fromSupabase = await fetchLiveOwnerEmailFromSupabase();
  if (fromSupabase) return fromSupabase;
  return fetchLiveOwnerEmailFromFirestore();
}

export function sanitizeProviderError(err: unknown, mode?: string): string {
  if (mode === 'brevo') {
    const warning = getBrevoKeyWarning();
    if (warning) return warning;
  }

  const raw = err instanceof Error ? err.message : 'Email provider failed.';
  const scrubbed = raw
    .replace(/xkeysib-[a-zA-Z0-9_-]+/g, '[redacted-key]')
    .replace(/xsmtpsib-[a-zA-Z0-9_-]+/g, '[redacted-key]')
    .replace(/re_[a-zA-Z0-9_-]+/g, '[redacted-key]');

  if (
    scrubbed.includes('ETIMEDOUT') ||
    scrubbed.includes('ECONNREFUSED') ||
    scrubbed.includes('ENETUNREACH') ||
    scrubbed.toLowerCase().includes('connection timeout')
  ) {
    return 'Gmail SMTP ports (465/587) timed out on this host. Use an HTTPS email key (BREVO_API_KEY starting with xkeysib- or RESEND_API_KEY) in your Environment Variables.';
  }
  if (scrubbed.includes('535') || scrubbed.toLowerCase().includes('invalid login')) {
    return 'Gmail rejected SMTP_USER or SMTP_PASS (535). Confirm SMTP_USER is your full Gmail and SMTP_PASS is an active 16-letter App Password.';
  }
  if (scrubbed.includes('(401)')) {
    return 'Brevo rejected the request (401). Confirm BREVO_API_KEY starts with xkeysib- and disable IP blocking in Brevo Security -> Authorised IPs.';
  }
  if (scrubbed.includes('(400)') && scrubbed.toLowerCase().includes('sender')) {
    return 'Brevo rejected the sender address. Verify your Gmail under Brevo -> Senders, Domains & IPs or set EMAIL_FROM to your verified Brevo email.';
  }
  return scrubbed.slice(0, 220);
}

async function sendViaResend(params: {
  to: string[];
  replyTo: string;
  senderName?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY!.trim();
  const label = (params.senderName || 'RHportfolio Orders').replace(/["<>]/g, '').trim();
  const fromAddress =
    process.env.EMAIL_FROM?.trim() || `${label} <onboarding@resend.dev>`;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: params.to,
      reply_to: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown Resend error');
    throw new Error(`Resend API error (${response.status}): ${errText}`);
  }
}

async function sendViaWeb3Forms(params: {
  name: string;
  replyTo: string;
  subject: string;
  text: string;
}): Promise<void> {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY!.trim();
  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      access_key: accessKey,
      from_name: 'RHportfolio Package Orders',
      name: params.name,
      email: params.replyTo,
      replyto: params.replyTo,
      subject: params.subject,
      message: params.text,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown Web3Forms error');
    throw new Error(`Web3Forms API error (${response.status}): ${errText}`);
  }
}

async function resolveBrevoVerifiedSender(apiKey: string): Promise<string | null> {
  if (cachedBrevoSenderEmail) return cachedBrevoSenderEmail;

  try {
    const sendersRes = await fetch('https://api.brevo.com/v3/senders', {
      headers: { 'api-key': apiKey, Accept: 'application/json' },
    });
    if (sendersRes.ok) {
      const data = (await sendersRes.json()) as {
        senders?: Array<{ email?: string; active?: boolean }>;
      };
      const active = data.senders?.find((s) => s.active && s.email) || data.senders?.[0];
      if (active?.email) {
        cachedBrevoSenderEmail = active.email.trim();
        return cachedBrevoSenderEmail;
      }
    }
  } catch {
    // Fall through to /v3/account lookup
  }

  try {
    const accountRes = await fetch('https://api.brevo.com/v3/account', {
      headers: { 'api-key': apiKey, Accept: 'application/json' },
    });
    if (accountRes.ok) {
      const account = (await accountRes.json()) as { email?: string };
      if (account.email) {
        cachedBrevoSenderEmail = account.email.trim();
        return cachedBrevoSenderEmail;
      }
    }
  } catch {
    // Ignore account lookup failure
  }

  return null;
}

async function postBrevoEmail(
  apiKey: string,
  senderEmail: string,
  params: {
    to: string[];
    replyTo: string;
    replyToName: string;
    senderName?: string;
    subject: string;
    text: string;
    html: string;
  }
): Promise<Response> {
  const safeSenderName = (params.senderName || 'RHportfolio Orders').replace(/["<>]/g, '').trim();
  return fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: safeSenderName, email: senderEmail },
      to: params.to.map((email) => ({ email })),
      replyTo: { email: params.replyTo, name: params.replyToName },
      subject: params.subject,
      textContent: params.text,
      htmlContent: params.html,
    }),
  });
}

async function sendViaBrevo(params: {
  to: string[];
  replyTo: string;
  replyToName: string;
  senderName?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY!.trim();
  const keyWarning = getBrevoKeyWarning();
  if (keyWarning) {
    throw new Error(keyWarning);
  }

  const verifiedSender = await resolveBrevoVerifiedSender(apiKey);
  const envSender = process.env.EMAIL_FROM?.trim();
  const primarySender = envSender || verifiedSender || params.to[0] || 'raqkibrony@gmail.com';

  let response = await postBrevoEmail(apiKey, primarySender, params);

  if (!response.ok && response.status === 400 && verifiedSender && verifiedSender !== primarySender) {
    response = await postBrevoEmail(apiKey, verifiedSender, params);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown Brevo error');
    throw new Error(`Brevo API error (${response.status}): ${errText}`);
  }
}

async function sendViaSmtp(params: {
  to: string[];
  replyTo: string;
  senderName?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const creds = resolveSmtpCreds();
  if (!creds) {
    throw new Error('Gmail SMTP credentials (SMTP_USER / SMTP_PASS) are not configured.');
  }
  const user = creds.user;
  const rawPass = creds.pass;
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const pass =
    host.toLowerCase().includes('gmail') && rawPass.replace(/\s+/g, '').length === 16
      ? rawPass.replace(/\s+/g, '')
      : rawPass;
  const configuredPort = Number(process.env.SMTP_PORT) || 465;
  const portsToTry = configuredPort === 465 ? [465, 587] : [configuredPort, 465];
  const label = (params.senderName || 'RHportfolio Orders').replace(/["<>]/g, '').trim();
  const fromAddress = process.env.EMAIL_FROM?.trim() || `"${label}" <${user}>`;

  let lastErr: unknown;
  for (const port of portsToTry) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      connectionTimeout: 3500,
      greetingTimeout: 3500,
      socketTimeout: 4500,
      auth: { user, pass },
    });

    try {
      await transporter.sendMail({
        from: fromAddress,
        to: params.to.join(', '),
        replyTo: params.replyTo,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      return;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : '';
      const isAuthFailure = msg.includes('535') || msg.toLowerCase().includes('invalid login');
      if (isAuthFailure) {
        throw err;
      }
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('SMTP connection failed on all ports.');
}

export type OutboundEmailProvider = 'smtp' | 'brevo' | 'resend' | 'unconfigured';

export function getOutboundEmailProvider(): OutboundEmailProvider {
  const mode = getEmailProviderMode();
  if (mode === 'smtp' || mode === 'brevo' || mode === 'resend') {
    return mode;
  }
  if (hasSmtpCreds()) return 'smtp';
  if (hasValidBrevoKey()) return 'brevo';
  if (process.env.RESEND_API_KEY?.trim()) return 'resend';
  return 'unconfigured';
}

export async function sendOutboundEmail(params: {
  to: string[];
  replyTo: string;
  replyToName: string;
  senderName: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ provider: OutboundEmailProvider }> {
  const provider = getOutboundEmailProvider();
  if (provider === 'unconfigured') {
    throw new Error('No outbound email provider configured.');
  }

  if (provider === 'smtp') {
    await sendViaSmtp(params);
    return { provider: 'smtp' };
  }
  if (provider === 'brevo') {
    try {
      await sendViaBrevo(params);
      return { provider: 'brevo' };
    } catch (brevoErr) {
      if (hasSmtpCreds()) {
        await sendViaSmtp(params);
        return { provider: 'smtp' };
      }
      throw brevoErr;
    }
  }
  await sendViaResend(params);
  return { provider: 'resend' };
}

export async function getEmailStatusSnapshot() {
  const provider = getEmailProviderMode();
  const liveEmail = await fetchLiveOwnerEmail();
  const recipients = resolveSafeOwnerRecipients(
    process.env.OWNER_NOTIFY_EMAIL,
    liveEmail,
    DEFAULT_OWNER_EMAILS
  );

  return {
    configured: provider !== 'unconfigured',
    provider,
    recipients,
    keyWarning: provider === 'brevo' ? getBrevoKeyWarning() : null,
    lastError: lastDeliveryError,
  };
}

export async function processInquiryNotifyRequest(params: {
  clientIp: string;
  body: unknown;
}): Promise<{ statusCode: number; payload: Record<string, unknown> }> {
  if (isRateLimited(params.clientIp)) {
    return {
      statusCode: 429,
      payload: {
        ok: false,
        delivered: false,
        error: 'Too many inquiry requests. Please wait a few minutes before sending again.',
      },
    };
  }

  const validation = validateNotifyPayload(params.body);
  if (!validation.valid || !validation.data) {
    return {
      statusCode: 400,
      payload: {
        ok: false,
        delivered: false,
        error: validation.error || 'Invalid inquiry payload.',
      },
    };
  }

  const inquiry = validation.data;
  const liveEmail = await fetchLiveOwnerEmail();
  const recipients = resolveSafeOwnerRecipients(
    process.env.OWNER_NOTIFY_EMAIL,
    liveEmail,
    DEFAULT_OWNER_EMAILS
  );
  const primaryRecipient = recipients[0] || DEFAULT_OWNER_EMAILS[0];

  const emailContent = buildOwnerEmailContent(inquiry);
  const mailtoUrl = buildMailtoFallbackUrl(
    primaryRecipient,
    emailContent.subject,
    emailContent.text
  );
  const gmailUrl = buildGmailComposeUrl(
    primaryRecipient,
    emailContent.subject,
    emailContent.text
  );

  const provider = getEmailProviderMode();
  if (provider === 'unconfigured') {
    return {
      statusCode: 200,
      payload: {
        ok: true,
        delivered: false,
        configured: false,
        provider,
        recipients,
        mailtoUrl,
        gmailUrl,
      },
    };
  }

  let usedProvider = provider;
  try {
    if (provider === 'smtp') {
      await sendViaSmtp({
        to: recipients,
        replyTo: inquiry.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html,
      });
    } else if (provider === 'brevo') {
      try {
        await sendViaBrevo({
          to: recipients,
          replyTo: inquiry.email,
          replyToName: inquiry.name,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });
      } catch (brevoErr) {
        if (hasSmtpCreds()) {
          usedProvider = 'smtp';
          await sendViaSmtp({
            to: recipients,
            replyTo: inquiry.email,
            subject: emailContent.subject,
            text: emailContent.text,
            html: emailContent.html,
          });
        } else {
          throw brevoErr;
        }
      }
    } else if (provider === 'web3forms') {
      await sendViaWeb3Forms({
        name: inquiry.name,
        replyTo: inquiry.email,
        subject: emailContent.subject,
        text: emailContent.text,
      });
    } else {
      await sendViaResend({
        to: recipients,
        replyTo: inquiry.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html,
      });
    }

    lastDeliveryError = null;
    return {
      statusCode: 200,
      payload: {
        ok: true,
        delivered: true,
        configured: true,
        provider: usedProvider,
        recipients,
      },
    };
  } catch (err) {
    const safeError = sanitizeProviderError(err, usedProvider);
    lastDeliveryError = safeError;
    console.error('Failed to send owner inquiry email notification:', safeError);
    return {
      statusCode: 200,
      payload: {
        ok: true,
        delivered: false,
        configured: true,
        provider: usedProvider,
        recipients,
        mailtoUrl,
        gmailUrl,
        error: safeError,
      },
    };
  }
}
