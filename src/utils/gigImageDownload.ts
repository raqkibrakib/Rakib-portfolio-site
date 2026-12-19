export type GigImageFormat = 'jpg' | 'png';

export const FIVERR_GIG_EXPORT_WIDTH = 1280;
export const FIVERR_GIG_EXPORT_HEIGHT = 769;

export interface CoverCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Computes a centered aspect-ratio-preserving cover crop rectangle
 * so exported Fiverr gig banners never stretch or distort.
 */
export function computeCoverCropRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number
): CoverCropRect {
  const safeSrcW = Math.max(1, sourceWidth);
  const safeSrcH = Math.max(1, sourceHeight);
  const safeDstW = Math.max(1, targetWidth);
  const safeDstH = Math.max(1, targetHeight);

  const srcRatio = safeSrcW / safeSrcH;
  const dstRatio = safeDstW / safeDstH;

  if (srcRatio > dstRatio) {
    const sw = safeSrcH * dstRatio;
    const sx = (safeSrcW - sw) / 2;
    return { sx, sy: 0, sw, sh: safeSrcH };
  }

  const sh = safeSrcW / dstRatio;
  const sy = (safeSrcH - sh) / 2;
  return { sx: 0, sy, sw: safeSrcW, sh };
}

export function sanitizeDownloadSlug(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'fiverr-gig-banner';
}

export function buildGigDownloadFilename(
  gigIdOrTitle: string,
  format: GigImageFormat,
  width = FIVERR_GIG_EXPORT_WIDTH,
  height = FIVERR_GIG_EXPORT_HEIGHT
): string {
  const slug = sanitizeDownloadSlug(gigIdOrTitle);
  const ext = format === 'png' ? 'png' : 'jpg';
  return `${slug}-hd-${width}x${height}.${ext}`;
}

function triggerBlobDownload(blobUrl: string, filename: string): void {
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to load gig image for HD export.'));
    img.src = src;
  });
}

export async function downloadGigImage(
  imageUrl: string,
  gigId: string,
  format: GigImageFormat,
  options?: { width?: number; height?: number }
): Promise<{ filename: string; width: number; height: number; fallback: boolean }> {
  const targetWidth = options?.width ?? FIVERR_GIG_EXPORT_WIDTH;
  const targetHeight = options?.height ?? FIVERR_GIG_EXPORT_HEIGHT;
  const filename = buildGigDownloadFilename(gigId, format, targetWidth, targetHeight);

  try {
    const img = await loadHtmlImage(imageUrl);
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (format === 'jpg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    const crop = computeCoverCropRect(
      img.naturalWidth || targetWidth,
      img.naturalHeight || targetHeight,
      targetWidth,
      targetHeight
    );

    ctx.drawImage(
      img,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      0,
      0,
      targetWidth,
      targetHeight
    );

    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'jpg' ? 0.96 : undefined;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, mimeType, quality)
    );

    if (!blob) {
      throw new Error('Failed to encode exported gig image.');
    }

    const objectUrl = URL.createObjectURL(blob);
    triggerBlobDownload(objectUrl, filename);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

    return { filename, width: targetWidth, height: targetHeight, fallback: false };
  } catch {
    // Graceful direct download fallback if external image blocks canvas export
    triggerBlobDownload(imageUrl, sanitizeDownloadSlug(gigId) + (format === 'png' ? '.png' : '.jpg'));
    return { filename, width: targetWidth, height: targetHeight, fallback: true };
  }
}
