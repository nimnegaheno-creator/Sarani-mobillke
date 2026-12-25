import { saveCustomImage } from './imageStorage';

export const BACKUP_LOCAL_STORAGE_KEYS = [
  'panatel_banner_slides_v5',
  'panatel_banner_slides_v4',
  'panatel_banner_slides_v1',
  'panatel_inline_content_v1',
  'panatel_store_settings_v2',
  'sarani_store_product_overrides_v1',
  'sarani_store_custom_products_v1',
  'sarani_store_expenses_v1',
  'sarani_store_repairs_v1',
  'sarani_repair_parts_v1',
  'sarani_store_cart_v1',
  'sarani_store_wishlist_v1',
  'sarani_store_orders_v1',
  'sarani_store_theme_v1',
] as const;

export interface FullStoreBackupPayload {
  app: 'panatel-sarani-store';
  version: 1;
  exportedAt: string;
  customImages: Record<string, string>;
  localStorageData: Record<string, string>;
}

export interface RestoreBackupResult {
  customImages: Record<string, string>;
  restoredImageCount: number;
  restoredKeyCount: number;
}

export function buildFullStoreBackupPayload(
  customImages: Record<string, string>
): FullStoreBackupPayload {
  const localStorageData: Record<string, string> = {};
  for (const key of BACKUP_LOCAL_STORAGE_KEYS) {
    try {
      const value = localStorage.getItem(key);
      if (value !== null) {
        localStorageData[key] = value;
      }
    } catch {
      // Ignore storage access errors
    }
  }

  return {
    app: 'panatel-sarani-store',
    version: 1,
    exportedAt: new Date().toISOString(),
    customImages,
    localStorageData,
  };
}

export function downloadFullStoreBackup(customImages: Record<string, string>): {
  filename: string;
  imageCount: number;
  keyCount: number;
} {
  const payload = buildFullStoreBackupPayload(customImages);
  const datePart = new Date().toISOString().slice(0, 10);
  const filename = `panatel-backup-${datePart}.json`;
  const blob = new Blob([JSON.stringify(payload)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return {
    filename,
    imageCount: Object.keys(payload.customImages).length,
    keyCount: Object.keys(payload.localStorageData).length,
  };
}

export async function restoreFullStoreBackupFromFile(
  file: File
): Promise<RestoreBackupResult> {
  const rawText = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('فایل انتخاب‌شده JSON معتبر نیست.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('ساختار فایل پشتیبان نامعتبر است.');
  }

  const candidate = parsed as Partial<FullStoreBackupPayload>;
  const rawImages =
    candidate.customImages && typeof candidate.customImages === 'object'
      ? candidate.customImages
      : {};
  const rawLocal =
    candidate.localStorageData && typeof candidate.localStorageData === 'object'
      ? candidate.localStorageData
      : {};

  const restoredImages: Record<string, string> = {};
  let restoredImageCount = 0;

  for (const [key, value] of Object.entries(rawImages)) {
    if (
      typeof key === 'string' &&
      typeof value === 'string' &&
      (value.startsWith('data:image/') ||
        value.startsWith('https://') ||
        value.startsWith('http://'))
    ) {
      await saveCustomImage(key, value);
      restoredImages[key] = value;
      restoredImageCount += 1;
    }
  }

  const allowedKeys = new Set<string>(BACKUP_LOCAL_STORAGE_KEYS);
  let restoredKeyCount = 0;

  for (const [key, value] of Object.entries(rawLocal)) {
    if (allowedKeys.has(key) && typeof value === 'string') {
      try {
        localStorage.setItem(key, value);
        restoredKeyCount += 1;
      } catch {
        // Ignore quota errors on individual keys
      }
    }
  }

  if (restoredImageCount === 0 && restoredKeyCount === 0) {
    throw new Error('اطلاعات معتبری برای بازیابی در این فایل پیدا نشد.');
  }

  return {
    customImages: restoredImages,
    restoredImageCount,
    restoredKeyCount,
  };
}
