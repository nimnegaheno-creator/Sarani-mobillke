export type MediaKind =
  | 'sliderBanner'
  | 'mobileBanner'
  | 'product'
  | 'showroom'
  | 'icon'
  | 'logo';

export interface MediaDimensionSpec {
  kind: MediaKind;
  label: string;
  /** Compact badge label shown on overlay chips */
  short: string;
  /** Full Persian guidance shown in tooltips and ImageManagerModal */
  detail: string;
  /** Recommended pixel size text */
  recommendedPx: string;
  /** Recommended aspect ratio text */
  aspectRatio: string;
  /** Max edge passed to optimizeImageFile */
  maxDimension: number;
}

export const MEDIA_SPECS: Record<MediaKind, MediaDimensionSpec> = {
  sliderBanner: {
    kind: 'sliderBanner',
    label: 'بنر اسلایدر اصلی پانورامایی (۵ اسلاید)',
    short: '2170×725 · 2.99:1',
    recommendedPx: '2170×725',
    aspectRatio: '2.99:1 پانورامایی سرتاسری',
    detail: 'بهترین ابعاد: 2170×725 پیکسل · نسبت دقیق 2.99:1 پانورامایی سرتاسری · نمایش کامل تمام‌کادر بدون متن و دکمه روی تصویر (WebP/JPG)',
    maxDimension: 2170,
  },
  mobileBanner: {
    kind: 'mobileBanner',
    label: 'کارت بنر موبایل',
    short: '1024×340 · 3:1',
    recommendedPx: '1024×340',
    aspectRatio: '3:1 افقی',
    detail: 'بهترین ابعاد: 1024×340 پیکسل · مقیاس دقیق 3:1 افقی · فرمت PNG یا WebP',
    maxDimension: 1200,
  },
  product: {
    kind: 'product',
    label: 'تصویر محصول',
    short: '1000×1000 · 1:1',
    recommendedPx: '1000×1000',
    aspectRatio: '1:1 مربع (یا 4:3)',
    detail: 'بهترین ابعاد: 1000×1000 پیکسل (نسبت مربع 1:1) · نمایش کامل بدون برش با پس‌زمینه سفید یا شفاف',
    maxDimension: 1000,
  },
  showroom: {
    kind: 'showroom',
    label: 'تصویر فضای فروشگاه',
    short: '1600×900 · 16:9',
    recommendedPx: '1600×900',
    aspectRatio: '16:9 افقی',
    detail: 'بهترین ابعاد: 1600×900 پیکسل · مقیاس 16:9 افقی · نور طبیعی و واضح',
    maxDimension: 1600,
  },
  icon: {
    kind: 'icon',
    label: 'آیکون',
    short: '128×128 / SVG · 1:1',
    recommendedPx: '128×128 یا 256×256',
    aspectRatio: '1:1 مربع',
    detail: 'بهترین ابعاد: 128×128 یا 256×256 پیکسل (یا فایل برداری SVG) · مقیاس مربع 1:1 · PNG با پس‌زمینه شفاف',
    maxDimension: 256,
  },
  logo: {
    kind: 'logo',
    label: 'لوگوی فروشگاه',
    short: '512×512 / SVG · 1:1',
    recommendedPx: '512×512 یا SVG',
    aspectRatio: '1:1 مربع',
    detail: 'بهترین ابعاد: 512×512 پیکسل یا فایل SVG · مقیاس مربع 1:1 · پس‌زمینه شفاف',
    maxDimension: 512,
  },
};

export interface ExtraBannerSlot {
  key: string;
  title: string;
  subtitle: string;
  copyName: string;
  defaultSrc: string;
  specKind: MediaKind;
}

export const MOBILE_ACTION_BANNER_SLOTS: ExtraBannerSlot[] = [
  {
    key: 'mobile-banner-products',
    title: 'بنر موبایل: محصولات (آبی)',
    subtitle: 'کارت اول زیر اسلایدر در نمای موبایل',
    copyName: 'PANATEL Mobile Banner Products Blue',
    defaultSrc: '/assets/aistudio/image_47212618.png',
    specKind: 'mobileBanner',
  },
  {
    key: 'mobile-banner-repair',
    title: 'بنر موبایل: تعمیرگاه (سبز)',
    subtitle: 'کارت دوم زیر اسلایدر در نمای موبایل',
    copyName: 'PANATEL Mobile Banner Repair Green',
    defaultSrc: '/assets/aistudio/image_625f7967.png',
    specKind: 'mobileBanner',
  },
  {
    key: 'mobile-banner-used',
    title: 'بنر موبایل: دست‌دوم‌ها (نارنجی)',
    subtitle: 'کارت سوم زیر اسلایدر در نمای موبایل',
    copyName: 'PANATEL Mobile Banner Used Phones Orange',
    defaultSrc: '/assets/aistudio/image_3a261fd6.png',
    specKind: 'mobileBanner',
  },
];

export interface IconRegistryItem {
  key: string;
  label: string;
  group: 'brand' | 'benefits' | 'categories' | 'software' | 'repair' | 'sections';
  groupLabel: string;
  specKind: 'icon' | 'logo';
}

export const STATIC_ICON_SLOTS: IconRegistryItem[] = [
  {
    key: 'icon-brand-logo',
    label: 'لوگوی اصلی فروشگاه (هدر و فوتر)',
    group: 'brand',
    groupLabel: 'لوگو و برند',
    specKind: 'logo',
  },
  {
    key: 'icon-trust-1',
    label: 'آیکون مزیت ۱: ضمانت اصالت کالا',
    group: 'benefits',
    groupLabel: 'نوار مزایا',
    specKind: 'icon',
  },
  {
    key: 'icon-trust-2',
    label: 'آیکون مزیت ۲: ارسال سریع',
    group: 'benefits',
    groupLabel: 'نوار مزایا',
    specKind: 'icon',
  },
  {
    key: 'icon-trust-3',
    label: 'آیکون مزیت ۳: قاب و لوازم متنوع',
    group: 'benefits',
    groupLabel: 'نوار مزایا',
    specKind: 'icon',
  },
  {
    key: 'icon-trust-4',
    label: 'آیکون مزیت ۴: کارکرده‌های تست‌شده',
    group: 'benefits',
    groupLabel: 'نوار مزایا',
    specKind: 'icon',
  },
  {
    key: 'icon-speaker-club',
    label: 'آیکون هدر باشگاه اسپیکر',
    group: 'sections',
    groupLabel: 'سایر بخش‌ها',
    specKind: 'icon',
  },
  {
    key: 'icon-used-badge',
    label: 'آیکون تایید بخش کارکرده‌ها',
    group: 'sections',
    groupLabel: 'سایر بخش‌ها',
    specKind: 'icon',
  },
  {
    key: 'icon-showroom-header',
    label: 'آیکون هدر فضای حضوری',
    group: 'sections',
    groupLabel: 'سایر بخش‌ها',
    specKind: 'icon',
  },
  {
    key: 'icon-showroom-f1',
    label: 'آیکون طبقه همکف شوروم',
    group: 'sections',
    groupLabel: 'سایر بخش‌ها',
    specKind: 'icon',
  },
  {
    key: 'icon-showroom-f2',
    label: 'آیکون طبقه دوم تعمیرات',
    group: 'sections',
    groupLabel: 'سایر بخش‌ها',
    specKind: 'icon',
  },
  {
    key: 'icon-footer-badge1',
    label: 'آیکون نشان اعتماد اول (فوتر)',
    group: 'sections',
    groupLabel: 'سایر بخش‌ها',
    specKind: 'icon',
  },
  {
    key: 'icon-footer-badge2',
    label: 'آیکون نشان اعتماد دوم (فوتر)',
    group: 'sections',
    groupLabel: 'سایر بخش‌ها',
    specKind: 'icon',
  },
  {
    key: 'icon-software-header',
    label: 'آیکون هدر خدمات نرم‌افزاری',
    group: 'software',
    groupLabel: 'خدمات نرم‌افزاری',
    specKind: 'icon',
  },
  {
    key: 'icon-software-apple-id',
    label: 'آیکون اپل‌آیدی و iCloud',
    group: 'software',
    groupLabel: 'خدمات نرم‌افزاری',
    specKind: 'icon',
  },
  {
    key: 'icon-software-apps-games',
    label: 'آیکون نصب بازی و برنامه',
    group: 'software',
    groupLabel: 'خدمات نرم‌افزاری',
    specKind: 'icon',
  },
  {
    key: 'icon-software-data-transfer',
    label: 'آیکون انتقال اطلاعات',
    group: 'software',
    groupLabel: 'خدمات نرم‌افزاری',
    specKind: 'icon',
  },
  {
    key: 'icon-software-os-fix',
    label: 'آیکون آپدیت و رفع مشکل',
    group: 'software',
    groupLabel: 'خدمات نرم‌افزاری',
    specKind: 'icon',
  },
  {
    key: 'icon-repair-header',
    label: 'آیکون هدر مرکز تعمیرات',
    group: 'repair',
    groupLabel: 'تعمیرات موبایل',
    specKind: 'icon',
  },
];
