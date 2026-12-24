import { BUNDLED_IMAGES } from './bundledAssets';

const DB_NAME = 'sarani_store_media_db';
const STORE_NAME = 'custom_images';
const FALLBACK_LS_KEY = 'sarani_store_custom_images_v1';

export type BannerImageKey =
  | 'banner-hero-main'
  | 'banner-promo-speakers'
  | 'banner-promo-cases'
  | 'showroom-ground'
  | 'showroom-floor2';

export const BANNER_IMAGE_SLOTS: {
  key: BannerImageKey;
  title: string;
  subtitle: string;
  defaultSrc: string;
}[] = [
  {
    key: 'banner-hero-main',
    title: 'بنر اصلی صفحه نخست (هدر اسپلیت)',
    subtitle: 'تصویر بزرگ بخش معرفی فروشگاه در بالای صفحه',
    defaultSrc: BUNDLED_IMAGES.heroFlagship,
  },
  {
    key: 'banner-promo-speakers',
    title: 'بنر تبلیغاتی پارتی‌باکس و اسپیکرها',
    subtitle: 'کارت تبلیغاتی سمت راست زیر بنر اصلی',
    defaultSrc: BUNDLED_IMAGES.partyboxSpeaker,
  },
  {
    key: 'banner-promo-cases',
    title: 'بنر تبلیغاتی قاب، گلس و شارژرهای فست',
    subtitle: 'کارت تبلیغاتی سمت چپ زیر بنر اصلی',
    defaultSrc: BUNDLED_IMAGES.casesChargers,
  },
  {
    key: 'showroom-ground',
    title: 'فضای داخلی طبقه همکف (ویترین و کلکسیون اسپیکر)',
    subtitle: 'تصویر معرفی شوروم و دکوراسیون اصلی پاناتل',
    defaultSrc: BUNDLED_IMAGES.showroomGround,
  },
  {
    key: 'showroom-floor2',
    title: 'طبقه دوم (بخش تعمیرات و خدمات نرم‌افزاری)',
    subtitle: 'تصویر سالن انتظار، پله‌های نورپردازی‌شده و میز تعمیر تخصصی',
    defaultSrc: BUNDLED_IMAGES.showroomFloor2,
  },
];

let cachedDbPromise: Promise<IDBDatabase> | null = null;

function openMediaDB(): Promise<IDBDatabase> {
  if (cachedDbPromise) return cachedDbPromise;

  cachedDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      cachedDbPromise = null;
      reject(new Error('مرورگر امکان ذخیره‌سازی دائمی تصویر (IndexedDB) را ندارد'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        cachedDbPromise = null;
      };
      db.onclose = () => {
        cachedDbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      cachedDbPromise = null;
      reject(request.error ?? new Error('باز کردن حافظه تصاویر ناموفق بود'));
    };
  });

  return cachedDbPromise;
}

function readFallbackLocalStorage(): Record<string, string> {
  try {
    const raw = localStorage.getItem(FALLBACK_LS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string' && isRenderableImageSource(v)) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function isRenderableImageSource(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) {
    // Reject obvious broken/undecodable raw types like HEIC/TIFF saved by older builds
    if (
      /^data:image\/(heic|heif|tiff|x-icon|vnd\.)/i.test(trimmed) &&
      !trimmed.startsWith('data:image/svg+xml')
    ) {
      return false;
    }
    return trimmed.includes(',');
  }
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./')
  );
}

export async function loadCustomImages(): Promise<Record<string, string>> {
  const fallback = readFallbackLocalStorage();
  try {
    const db = await openMediaDB();
    const fromIdb = await new Promise<Record<string, string>>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const keysReq = store.getAllKeys();
      const valsReq = store.getAll();

      tx.oncomplete = () => {
        const result: Record<string, string> = {};
        const keys = keysReq.result as string[];
        const vals = valsReq.result as string[];
        keys.forEach((k, idx) => {
          if (typeof k === 'string' && typeof vals[idx] === 'string' && isRenderableImageSource(vals[idx])) {
            result[k] = vals[idx];
          }
        });
        resolve(result);
      };
      tx.onerror = () => reject(tx.error ?? new Error('خطا در خواندن تصاویر ذخیره‌شده'));
    });

    // Merge legacy localStorage entries without losing anything
    const merged: Record<string, string> = { ...fallback, ...fromIdb };

    // Migrate any fallback-only keys silently into IndexedDB
    const keysToMigrate = Object.keys(fallback).filter((k) => !fromIdb[k]);
    if (keysToMigrate.length > 0) {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        keysToMigrate.forEach((k) => store.put(fallback[k], k));
        await new Promise<void>((res, rej) => {
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        });
        try {
          localStorage.removeItem(FALLBACK_LS_KEY);
        } catch {
          // Ignore cleanup errors
        }
      } catch {
        // Keep fallback intact if migration fails
      }
    }

    return merged;
  } catch {
    return fallback;
  }
}

let persistRequested = false;

async function requestPersistentStorage(): Promise<void> {
  if (persistRequested) return;
  persistRequested = true;
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported or denied storage persist requests
  }
}

export async function saveCustomImage(key: string, dataUrl: string): Promise<void> {
  if (!isRenderableImageSource(dataUrl)) {
    throw new Error('فرمت تصویر برای نمایش در سایت معتبر نیست (از JPG، PNG یا WebP استفاده کنید).');
  }

  let idbError: unknown = null;
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('ذخیره تصویر در حافظه مرورگر ناموفق بود'));
      tx.onabort = () => reject(tx.error ?? new Error('فضای ذخیره‌سازی مرورگر پر شده است'));
    });
    void requestPersistentStorage();
    return;
  } catch (err) {
    idbError = err;
  }

  // Fallback to localStorage only if it actually succeeds
  try {
    const current = readFallbackLocalStorage();
    current[key] = dataUrl;
    localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(current));
    return;
  } catch {
    const isQuota =
      idbError instanceof DOMException && idbError.name === 'QuotaExceededError';
    throw new Error(
      isQuota
        ? 'فضای ذخیره‌سازی مرورگر پر شده است. چند تصویر غیرضروری را بازنشانی یا نسخه پشتیبان بگیرید.'
        : 'امکان ذخیره دائمی تصویر در این مرورگر وجود ندارد (حالت خصوصی/محدودیت حافظه).'
    );
  }
}

export async function deleteCustomImage(key: string): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('خطا در حذف تصویر'));
    });
  } catch {
    // Continue to clear fallback
  }
  try {
    const current = readFallbackLocalStorage();
    if (key in current) {
      delete current[key];
      localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(current));
    }
  } catch {
    // Ignore storage error
  }
}

export async function clearAllCustomImages(): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('خطا در پاک‌سازی تصاویر'));
    });
  } catch {
    // Continue to clear fallback
  }
  try {
    localStorage.removeItem(FALLBACK_LS_KEY);
  } catch {
    // Ignore storage error
  }
}

export interface OptimizedImageResult {
  dataUrl: string;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
  format: 'webp' | 'jpeg' | 'png' | 'svg';
  savedPercent: number;
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  if (dataUrl.includes(';base64,')) {
    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
  }
  return new Blob([base64]).size;
}

export function formatFileSizeFa(bytes: number): string {
  if (bytes < 1024) return `${bytes} بایت`;
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} کیلوبایت`;
  }
  return `${(kb / 1024).toFixed(1)} مگابایت`;
}

function inferIsImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif|svg|avif|bmp|heic|heif|tiff?)$/i.test(file.name);
}

function isSvgFile(file: File): boolean {
  return file.type === 'image/svg+xml' || /\.svg$/i.test(file.name);
}

function isUnsupportedRawExtension(file: File): boolean {
  return (
    /image\/(heic|heif|tiff)/i.test(file.type) ||
    /\.(heic|heif|tiff?)$/i.test(file.name)
  );
}

async function decodeImageSource(
  file: File
): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  // Prefer createImageBitmap with automatic EXIF orientation (handles sideways iPhone photos!)
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: 'from-image',
      });
      if (bitmap.width > 0 && bitmap.height > 0) {
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          cleanup: () => bitmap.close?.(),
        };
      }
      bitmap.close?.();
    } catch {
      // Fall through to HTMLImageElement decoder below
    }
  }

  return await new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (!width || !height) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('ابعاد تصویر قابل خواندن نیست'));
        return;
      }
      resolve({
        source: img,
        width,
        height,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          isUnsupportedRawExtension(file)
            ? 'فرمت HEIC/TIFF در این مرورگر پشتیبانی نمی‌شود. لطفاً تصویر را به JPG، PNG یا WebP تبدیل کنید.'
            : 'این فایل تصویر خراب یا ناسازگار است و قابل بهینه‌سازی نیست.'
        )
      );
    };
    img.src = objectUrl;
  });
}

function getTargetByteBudget(maxDimension: number): number {
  if (maxDimension <= 512) return 60 * 1024; // Icons & logos: <= 60 KB
  if (maxDimension <= 1050) return 150 * 1024; // Product photos: <= 150 KB
  return 260 * 1024; // Banners & showroom photos: <= 260 KB
}

function detectAlphaChannel(ctx: CanvasRenderingContext2D, w: number, h: number): boolean {
  try {
    // Sample a fast grid of pixels (max ~40x40) to detect genuine transparency
    const stepX = Math.max(1, Math.floor(w / 32));
    const stepY = Math.max(1, Math.floor(h / 32));
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y += stepY) {
      for (let x = 0; x < w; x += stepX) {
        if (data[(y * w + x) * 4 + 3] < 245) {
          return true;
        }
      }
    }
  } catch {
    // Ignore readback errors
  }
  return false;
}

/**
 * Automatically decodes, orients (EXIF), resizes, detects transparency,
 * and adaptively compresses ANY imported image into a fast, browser-safe WebP/JPEG/PNG data URL.
 * Rejects cleanly instead of saving broken raw blobs.
 */
export async function optimizeImageFileWithStats(
  file: File,
  maxDimension = 1000
): Promise<OptimizedImageResult> {
  if (!inferIsImageFile(file)) {
    throw new Error('فایل انتخاب‌شده یک تصویر معتبر نیست (JPG، PNG، WebP یا SVG انتخاب کنید).');
  }

  // Keep SVG vectors untouched (lightweight & sharp at any zoom)
  if (isSvgFile(file)) {
    const svgText = await file.text();
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
    const optimizedBytes = estimateDataUrlBytes(encoded);
    return {
      dataUrl: encoded,
      originalBytes: file.size,
      optimizedBytes,
      width: maxDimension,
      height: maxDimension,
      format: 'svg',
      savedPercent: 0,
    };
  }

  const decoded = await decodeImageSource(file);
  try {
    const targetBudget = getTargetByteBudget(maxDimension);
    const preserveTransparencyDefault = maxDimension <= 512;

    // Initial high-quality scale (never upscale tiny images)
    let scale = Math.min(1, maxDimension / Math.max(decoded.width, decoded.height));
    let targetW = Math.max(1, Math.round(decoded.width * scale));
    let targetH = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d', { willReadFrequently: false });
    if (!ctx) {
      throw new Error('مرورگر قادر به پردازش تصویر نیست.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded.source, 0, 0, targetW, targetH);

    const hasAlpha = preserveTransparencyDefault || detectAlphaChannel(ctx, targetW, targetH);

    // Try WebP encoding first (works in Chrome/Edge/Firefox/modern Safari, supports alpha!)
    const encodePass = (
      w: number,
      h: number,
      quality: number,
      forceOpaqueJpeg: boolean
    ): { dataUrl: string; format: 'webp' | 'jpeg' | 'png' } => {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const passCtx = canvas.getContext('2d');
      if (!passCtx) throw new Error('خطا در بهینه‌سازی تصویر');
      passCtx.imageSmoothingEnabled = true;
      passCtx.imageSmoothingQuality = 'high';
      passCtx.clearRect(0, 0, w, h);

      if (forceOpaqueJpeg) {
        // Fill white studio backdrop before opaque JPEG so transparent cutouts never turn black
        passCtx.fillStyle = '#FFFFFF';
        passCtx.fillRect(0, 0, w, h);
      }

      passCtx.drawImage(decoded.source, 0, 0, w, h);

      if (!forceOpaqueJpeg) {
        const webp = canvas.toDataURL('image/webp', quality);
        if (webp.startsWith('data:image/webp')) {
          return { dataUrl: webp, format: 'webp' };
        }
        if (hasAlpha) {
          return { dataUrl: canvas.toDataURL('image/png'), format: 'png' };
        }
      }

      // Fallback to crisp opaque JPEG (ensuring white background underneath)
      if (!forceOpaqueJpeg && !hasAlpha) {
        passCtx.fillStyle = '#FFFFFF';
        passCtx.fillRect(0, 0, w, h);
        passCtx.drawImage(decoded.source, 0, 0, w, h);
      }
      return { dataUrl: canvas.toDataURL('image/jpeg', quality), format: 'jpeg' };
    };

    const qualities = hasAlpha ? [0.86, 0.78, 0.7, 0.62] : [0.85, 0.78, 0.7, 0.62, 0.54];
    let best = encodePass(targetW, targetH, qualities[0], false);
    let bestBytes = estimateDataUrlBytes(best.dataUrl);

    for (let i = 1; i < qualities.length && bestBytes > targetBudget; i++) {
      const attempt = encodePass(targetW, targetH, qualities[i], best.format === 'jpeg');
      const attemptBytes = estimateDataUrlBytes(attempt.dataUrl);
      if (attemptBytes < bestBytes) {
        best = attempt;
        bestBytes = attemptBytes;
      }
    }

    // If still heavier than budget (very noisy photo), step down resolution gently (max 2 steps)
    let step = 0;
    while (bestBytes > targetBudget * 1.25 && step < 2 && Math.max(targetW, targetH) > 480) {
      step += 1;
      scale *= 0.82;
      targetW = Math.max(1, Math.round(decoded.width * scale));
      targetH = Math.max(1, Math.round(decoded.height * scale));
      const attempt = encodePass(targetW, targetH, 0.68, best.format === 'jpeg');
      const attemptBytes = estimateDataUrlBytes(attempt.dataUrl);
      if (attemptBytes < bestBytes) {
        best = attempt;
        bestBytes = attemptBytes;
      } else {
        break;
      }
    }

    const savedPercent =
      file.size > 0 && bestBytes < file.size
        ? Math.round(((file.size - bestBytes) / file.size) * 100)
        : 0;

    return {
      dataUrl: best.dataUrl,
      originalBytes: file.size,
      optimizedBytes: bestBytes,
      width: targetW,
      height: targetH,
      format: best.format,
      savedPercent,
    };
  } finally {
    decoded.cleanup();
  }
}

export async function optimizeImageFile(file: File, maxDimension = 1000): Promise<string> {
  const result = await optimizeImageFileWithStats(file, maxDimension);
  return result.dataUrl;
}
