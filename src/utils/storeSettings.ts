export interface StoreSettings {
  storeName: string;
  englishBrand: string;
  tagline: string;
  address: string;
  phoneLandline: string;
  phoneMobile: string;
  workingHours: string;
  whatsappNumber: string;
  instagramHandle: string;
  mapUrl: string;
  receiptWarrantyNote: string;
  showDemoNotice: boolean;
  footerCopyright: string;
}

export const STORE_SETTINGS_STORAGE_KEY = 'panatel_store_settings_v2';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'موبایل سارانی (پاناتل)',
  englishBrand: 'PANATEL',
  tagline: 'فروش تخصصی موبایل، کلکسیون اسپیکر، اکسسوری و مرکز تعمیرات و نرم‌افزار',
  address: 'موبایل سارانی (پاناتل) — طبقه همکف فروش، طبقه دوم تعمیرات و نرم‌افزار',
  phoneLandline: '',
  phoneMobile: '۰۹۳۸ ۳۰۱ ۹۴۵۳',
  workingHours: 'همه‌روزه از ۱۰:۰۰ تا ۲۱:۰۰',
  whatsappNumber: '09383019453',
  instagramHandle: 'mobile_panatel',
  mapUrl: '',
  receiptWarrantyNote:
    'تحویل دستگاه تنها با ارائه این قبض یا کد پیگیری امکان‌پذیر است. فروشگاه نسبت به اطلاعات ذخیره‌شده روی دستگاه مسئولیتی ندارد؛ لطفاً پیش از تحویل از اطلاعات خود نسخه پشتیبان تهیه نمایید.',
  showDemoNotice: false,
  footerCopyright: '© ۱۴۰۵ فروشگاه و مرکز تخصصی موبایل سارانی (پاناتل)',
};

export function loadStoreSettings(): StoreSettings {
  try {
    const raw = localStorage.getItem(STORE_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StoreSettings>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STORE_SETTINGS;
    const merged: StoreSettings = {
      ...DEFAULT_STORE_SETTINGS,
      ...parsed,
    };
    if (merged.storeName === 'پاناتل (موبایل سارانی)' || merged.storeName === 'سارانی استور') {
      merged.storeName = DEFAULT_STORE_SETTINGS.storeName;
    }
    if (merged.address.includes('پاناتل (موبایل سارانی)')) {
      merged.address = merged.address.replace('پاناتل (موبایل سارانی)', 'موبایل سارانی (پاناتل)');
    }
    if (merged.address.includes('نشانی دقیق در پنل مدیریت قابل ویرایش است')) {
      merged.address = DEFAULT_STORE_SETTINGS.address;
    }
    if (
      merged.phoneLandline.includes('نیازمند تایید') ||
      merged.phoneLandline.includes('پیش‌شماره ۳۵۷۲')
    ) {
      merged.phoneLandline = '';
    }
    if (merged.footerCopyright.includes('پاناتل (موبایل سارانی)')) {
      merged.footerCopyright = merged.footerCopyright.replace(
        'پاناتل (موبایل سارانی)',
        'موبایل سارانی (پاناتل)'
      );
    }
    return merged;
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export function saveStoreSettings(settings: StoreSettings): void {
  try {
    localStorage.setItem(STORE_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or serialization errors
  }
}

function toAsciiDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/\D/g, '');
}

/**
 * Normalizes an Iranian or international phone number into a safe wa.me URL.
 * Returns null if no valid phone digits exist.
 */
export function buildWhatsAppUrl(rawPhone: string, message: string): string | null {
  let digits = toAsciiDigits(rawPhone);
  if (!digits) return null;

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = `98${digits.slice(1)}`;
  } else if (digits.length === 10 && digits.startsWith('9')) {
    digits = `98${digits}`;
  }

  if (digits.length < 8) return null;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}
