const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']);
const MAX_SOURCE_BYTES = 10 * 1024 * 1024; // 10 MB before client-side resizing
const MAX_WIDTH_PX = 1280;
const OUTPUT_QUALITY = 0.82;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
    img.src = src;
  });
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  const mime = (file.type || '').toLowerCase();
  if (!ALLOWED_TYPES.has(mime)) {
    throw new Error('Please choose a PNG, JPG, WebP, or GIF image.');
  }
  if (file.size === 0) {
    throw new Error('The selected file is empty.');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('Image is too large (max 10 MB). Please pick a smaller image.');
  }

  // Keep small animated GIFs intact so animation isn't lost
  if (mime === 'image/gif' && file.size <= 1.8 * 1024 * 1024) {
    return readFileAsDataUrl(file);
  }

  const sourceUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(sourceUrl);

  const scale = img.naturalWidth > MAX_WIDTH_PX ? MAX_WIDTH_PX / img.naturalWidth : 1;
  const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
  const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return sourceUrl;

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const webpDataUrl = canvas.toDataURL('image/webp', OUTPUT_QUALITY);
  if (webpDataUrl.startsWith('data:image/webp')) {
    return webpDataUrl;
  }
  return canvas.toDataURL('image/jpeg', OUTPUT_QUALITY);
}

export async function uploadPortfolioImageFile(
  file: File,
  idToken: string | null
): Promise<string> {
  if (!idToken) {
    throw new Error('Please sign in as admin before uploading images.');
  }

  const dataUrl = await compressImageFileToDataUrl(file);

  const res = await fetch('/api/uploads/portfolio-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ dataUrl, fileName: file.name }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    imageUrl?: string;
    error?: string;
  };

  if (!res.ok || !payload.ok || !payload.imageUrl) {
    throw new Error(payload.error || 'Image upload failed. Please try again.');
  }

  return payload.imageUrl;
}
