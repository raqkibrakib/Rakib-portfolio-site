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

function getEmailProviderMode(): 'brevo' | 'resend' | 'smtp' | 'unconfigured' {
  if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.trim().length > 0) {
    return 'brevo';
  }
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().length > 0) {
    return 'resend';
  }
  if (
    process.env.SMTP_USER &&
    process.env.SMTP_USER.trim().length > 0 &&
    process.env.SMTP_PASS &&
    process.env.SMTP_PASS.trim().length > 0
  ) {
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

async function sendViaBrevo(params: {
  to: string[];
  replyTo: string;
  replyToName: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY!.trim();
  const senderEmail =
    process.env.EMAIL_FROM?.trim() || params.to[0] || 'raqkibrony@gmail.com';

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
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
  const port = Number(process.env.SMTP_PORT) || 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: { user, pass },
  });

  const fromAddress = process.env.EMAIL_FROM?.trim() || `"RHportfolio" <${user}>`;

  await transporter.sendMail({
    from: fromAddress,
    to: params.to.join(', '),
    replyTo: params.replyTo,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });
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

    try {
      if (provider === 'brevo') {
        await sendViaBrevo({
          to: recipients,
          replyTo: payload.email,
          replyToName: payload.name,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });
      } else if (provider === 'resend') {
        await sendViaResend({
          to: recipients,
          replyTo: payload.email,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });
      } else {
        await sendViaSmtp({
          to: recipients,
          replyTo: payload.email,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });
      }

      res.json({
        ok: true,
        delivered: true,
        configured: true,
        provider,
        recipients,
      });
    } catch (err) {
      console.error('Failed to send owner inquiry email notification:', err);
      res.json({
        ok: true,
        delivered: false,
        configured: true,
        provider,
        recipients,
        mailtoUrl,
        gmailUrl,
        error: 'Email service returned an error; inquiry saved in Firestore inbox.',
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
