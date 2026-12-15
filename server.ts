import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import nodemailer from 'nodemailer';
import {
  buildGmailComposeUrl,
  buildMailtoFallbackUrl,
  buildOwnerEmailContent,
  resolveSafeOwnerRecipients,
  validateNotifyPayload,
} from './src/utils/emailPayload.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DEFAULT_OWNER_EMAILS = ['raqkibrony@gmail.com', 'ff01611165083@gmail.com'];

interface RateBucket {
  count: number;
  resetAt: number;
}

const ipRateLimits = new Map<string, RateBucket>();

function isRateLimited(ip: string): boolean {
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

function hasSmtpCreds(): boolean {
  return Boolean(
    process.env.SMTP_USER &&
      process.env.SMTP_USER.trim().length > 0 &&
      process.env.SMTP_PASS &&
      process.env.SMTP_PASS.trim().length > 0
  );
}

function hasValidBrevoKey(): boolean {
  const key = process.env.BREVO_API_KEY?.trim() || '';
  return key.length > 0 && !key.startsWith('xsmtpsib-');
}

function getEmailProviderMode(): 'smtp' | 'brevo' | 'resend' | 'unconfigured' {
  const preferred = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (preferred === 'smtp' && hasSmtpCreds()) {
    return 'smtp';
  }
  if (hasSmtpCreds() && !hasValidBrevoKey() && !process.env.RESEND_API_KEY?.trim()) {
    return 'smtp';
  }
  if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.trim().length > 0) {
    return 'brevo';
  }
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().length > 0) {
    return 'resend';
  }
  if (hasSmtpCreds()) {
    return 'smtp';
  }
  return 'unconfigured';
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

async function sendViaResend(params: {
  to: string[];
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY!.trim();
  const fromAddress =
    process.env.EMAIL_FROM?.trim() || 'RHportfolio Orders <onboarding@resend.dev>';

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

let lastDeliveryError: string | null = null;
let cachedBrevoSenderEmail: string | null = null;

function getBrevoKeyWarning(): string | null {
  const key = process.env.BREVO_API_KEY?.trim() || '';
  if (!key) return null;
  if (key.startsWith('xsmtpsib-')) {
    return 'BREVO_API_KEY starts with xsmtpsib- (SMTP password). Replace it with an API Key starting with xkeysib- from Brevo -> SMTP & API -> API Keys.';
  }
  return null;
}

function sanitizeProviderError(err: unknown, mode?: string): string {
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
    return 'Gmail SMTP ports (465/587) timed out — Render Free Tier blocks outbound SMTP ports. Use an HTTPS email key (BREVO_API_KEY starting with xkeysib-) or host without SMTP blocks.';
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
    subject: string;
    text: string;
    html: string;
  }
): Promise<Response> {
  return fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: 'RHportfolio Orders', email: senderEmail },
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
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const user = process.env.SMTP_USER!.trim();
  const rawPass = process.env.SMTP_PASS!.trim();
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const pass =
    host.toLowerCase().includes('gmail') && rawPass.replace(/\s+/g, '').length === 16
      ? rawPass.replace(/\s+/g, '')
      : rawPass;
  const configuredPort = Number(process.env.SMTP_PORT) || 465;
  const portsToTry = configuredPort === 465 ? [465, 587] : [configuredPort, 465];
  const fromAddress = process.env.EMAIL_FROM?.trim() || `"RHportfolio Orders" <${user}>`;

  let lastErr: unknown;
  for (const port of portsToTry) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      connectionTimeout: 6500,
      greetingTimeout: 6500,
      socketTimeout: 8000,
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

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/inquiries/email-status', async (_req, res) => {
    const provider = getEmailProviderMode();
    const liveEmail = await fetchLiveOwnerEmailFromFirestore();
    const recipients = resolveSafeOwnerRecipients(
      process.env.OWNER_NOTIFY_EMAIL,
      liveEmail,
      DEFAULT_OWNER_EMAILS
    );

    res.json({
      configured: provider !== 'unconfigured',
      provider,
      recipients,
      keyWarning: provider === 'brevo' ? getBrevoKeyWarning() : null,
      lastError: lastDeliveryError,
    });
  });

  app.post('/api/inquiries/notify', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        delivered: false,
        error: 'Too many inquiry requests. Please wait a few minutes before sending again.',
      });
      return;
    }

    const validation = validateNotifyPayload(req.body);
    if (!validation.valid || !validation.data) {
      res.status(400).json({
        ok: false,
        delivered: false,
        error: validation.error || 'Invalid inquiry payload.',
      });
      return;
    }

    const payload = validation.data;
    const liveEmail = await fetchLiveOwnerEmailFromFirestore();
    const recipients = resolveSafeOwnerRecipients(
      process.env.OWNER_NOTIFY_EMAIL,
      liveEmail,
      DEFAULT_OWNER_EMAILS
    );
    const primaryRecipient = recipients[0] || DEFAULT_OWNER_EMAILS[0];

    const emailContent = buildOwnerEmailContent(payload);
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
      res.json({
        ok: true,
        delivered: false,
        configured: false,
        provider,
        recipients,
        mailtoUrl,
        gmailUrl,
      });
      return;
    }

    let usedProvider = provider;
    try {
      if (provider === 'smtp') {
        await sendViaSmtp({
          to: recipients,
          replyTo: payload.email,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });
      } else if (provider === 'brevo') {
        try {
          await sendViaBrevo({
            to: recipients,
            replyTo: payload.email,
            replyToName: payload.name,
            subject: emailContent.subject,
            text: emailContent.text,
            html: emailContent.html,
          });
        } catch (brevoErr) {
          if (hasSmtpCreds()) {
            usedProvider = 'smtp';
            await sendViaSmtp({
              to: recipients,
              replyTo: payload.email,
              subject: emailContent.subject,
              text: emailContent.text,
              html: emailContent.html,
            });
          } else {
            throw brevoErr;
          }
        }
      } else {
        await sendViaResend({
          to: recipients,
          replyTo: payload.email,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });
      }

      lastDeliveryError = null;
      res.json({
        ok: true,
        delivered: true,
        configured: true,
        provider: usedProvider,
        recipients,
      });
    } catch (err) {
      const safeError = sanitizeProviderError(err, usedProvider);
      lastDeliveryError = safeError;
      console.error('Failed to send owner inquiry email notification:', safeError);
      res.json({
        ok: true,
        delivered: false,
        configured: true,
        provider: usedProvider,
        recipients,
        mailtoUrl,
        gmailUrl,
        error: safeError,
      });
    }
  });

  if (!IS_PRODUCTION) {
    const viteModule = await import('vite');
    const vite = await viteModule.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RHportfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
