import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

export const OWNER_ADMIN_EMAIL = 'ff01611165083@gmail.com';
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB binary limit after compression
export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'portfolio');

export const SAFE_FILENAME_REGEX = /^proj_[a-zA-Z0-9_-]{4,64}\.(jpg|png|webp|gif)$/;

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

export interface VerifiedUploadImage {
  ext: 'jpg' | 'png' | 'webp' | 'gif';
  mime: string;
  buffer: Buffer;
}

export function detectImageFormatFromBytes(buffer: Buffer): 'jpg' | 'png' | 'webp' | 'gif' | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  // GIF: GIF87a or GIF89a
  const gifSig = buffer.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return 'gif';
  }
  // WebP: RIFF....WEBP
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'webp';
  }

  return null;
}

export function parseAndValidateImageDataUrl(rawDataUrl: unknown):
  | { ok: true; value: VerifiedUploadImage }
  | { ok: false; error: string } {
  if (typeof rawDataUrl !== 'string') {
    return { ok: false, error: 'Missing image data.' };
  }
  const match = rawDataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    return { ok: false, error: 'Only PNG, JPG, WebP, or GIF images are allowed.' };
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0) {
    return { ok: false, error: 'Uploaded image is empty.' };
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'Image is too large (max 2 MB after compression).' };
  }

  const detectedExt = detectImageFormatFromBytes(buffer);
  if (!detectedExt) {
    return { ok: false, error: 'File content is not a valid PNG, JPG, WebP, or GIF image.' };
  }

  return {
    ok: true,
    value: {
      ext: detectedExt,
      mime: MIME_BY_EXT[detectedExt],
      buffer,
    },
  };
}

export async function verifyAdminBearerToken(authHeader: string | undefined): Promise<{
  ok: boolean;
  uid?: string;
  error?: string;
}> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, error: 'Admin sign-in is required to upload images.' };
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length < 20) {
    return { ok: false, error: 'Invalid authentication token.' };
  }

  // If Supabase is configured on server env, verify via Supabase auth endpoint first
  const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const supabaseAnonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const sbRes = await fetch(`${supabaseUrl.replace(/\/$/, '')}/auth/v1/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
          apikey: supabaseAnonKey,
        },
      });
      if (sbRes.ok) {
        const sbUser = (await sbRes.json()) as {
          id?: string;
          email?: string;
          email_confirmed_at?: string;
          confirmed_at?: string;
        };
        const email = (sbUser.email || '').trim().toLowerCase();
        const verified = Boolean(sbUser.email_confirmed_at || sbUser.confirmed_at);
        if (verified && email === OWNER_ADMIN_EMAIL.toLowerCase()) {
          return { ok: true, uid: sbUser.id || 'owner' };
        }
      }
    } catch {
      // Fall through to Firebase token verification
    }
  }

  // Verify Firebase ID token using public Identity Toolkit REST endpoint (no IAM needed)
  try {
    const apiKey = firebaseConfig.apiKey;
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
      }
    );
    if (!res.ok) {
      return { ok: false, error: 'Your admin session expired. Please sign in again.' };
    }
    const payload = (await res.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };
    const user = payload.users?.[0];
    const email = (user?.email || '').trim().toLowerCase();
    if (!user || !user.emailVerified || email !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      return { ok: false, error: 'Only the verified portfolio owner can upload images.' };
    }
    return { ok: true, uid: user.localId };
  } catch {
    return { ok: false, error: 'Unable to verify admin credentials right now.' };
  }
}

export async function processPortfolioImageUpload(params: {
  authHeader?: string;
  body: unknown;
}): Promise<{ statusCode: number; payload: Record<string, unknown> }> {
  const authResult = await verifyAdminBearerToken(params.authHeader);
  if (!authResult.ok) {
    return {
      statusCode: 401,
      payload: { ok: false, error: authResult.error || 'Unauthorized' },
    };
  }

  const rawDataUrl =
    params.body && typeof params.body === 'object' && 'dataUrl' in params.body
      ? (params.body as { dataUrl?: unknown }).dataUrl
      : undefined;

  const validated = parseAndValidateImageDataUrl(rawDataUrl);
  if (!validated.ok) {
    return {
      statusCode: 400,
      payload: { ok: false, error: validated.error },
    };
  }

  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const randomPart = crypto.randomBytes(8).toString('hex');
    const filename = `proj_${Date.now()}_${randomPart}.${validated.value.ext}`;
    const targetPath = path.join(UPLOAD_DIR, filename);
    fs.writeFileSync(targetPath, validated.value.buffer);

    return {
      statusCode: 201,
      payload: {
        ok: true,
        imageUrl: `/api/uploads/portfolio/${filename}`,
        filename,
        sizeBytes: validated.value.buffer.length,
        mime: validated.value.mime,
      },
    };
  } catch {
    return {
      statusCode: 500,
      payload: { ok: false, error: 'Could not save image on the server. Please try again.' },
    };
  }
}

export function resolveUploadedImagePath(rawFilename: string): {
  filePath: string;
  contentType: string;
} | null {
  const filename = path.basename(rawFilename);
  if (!SAFE_FILENAME_REGEX.test(filename)) return null;

  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;
  if (!fs.existsSync(resolved)) return null;

  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) return null;

  return { filePath: resolved, contentType };
}
