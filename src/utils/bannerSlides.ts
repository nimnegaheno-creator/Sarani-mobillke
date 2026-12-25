import { Product } from '../data/storeData';
import { BUNDLED_IMAGES, resolveBundledOrCustomImage } from './bundledAssets';

export type BannerSlideTarget =
  | 'catalog'
  | 'bestselling'
  | 'tour'
  | 'discounts'
  | 'used'
  | 'repair'
  | 'software'
  | 'speakers'
  | 'cases'
  | 'content'
  | 'product';

export interface CustomBannerSlide {
  id: string;
  kind: 'brand' | 'promo';
  enabled: boolean;
  title: string;
  subtitle: string;
  badgeText: string;
  ctaLabel: string;
  secondaryCtaLabel?: string;
  target: BannerSlideTarget;
  secondaryTarget?: BannerSlideTarget;
  targetProductId?: string;
  imageSource: string; // BundledImageKey OR data URL OR https URL OR /assets/...
  showBrandRow?: boolean;
  subtitleLine2?: string;
  theme?: 'dark' | 'cobalt' | 'oak' | 'champagne' | 'stairs';
}

// Bumped to v5 for the redesigned minimal 5-slide editorial hero set
export const BANNER_SLIDES_STORAGE_KEY = 'panatel_banner_slides_v5';

export const BANNER_TARGET_OPTIONS: {
  id: BannerSlideTarget;
  label: string;
}[] = [
  { id: 'bestselling', label: 'پرفروش‌ترین محصولات' },
  { id: 'catalog', label: 'فهرست محصولات' },
  { id: 'speakers', label: 'دسته‌بندی اسپیکر و صوتی' },
  { id: 'cases', label: 'دسته‌بندی قاب و لوازم جانبی' },
  { id: 'content', label: 'دسته‌بندی تجهیزات تولید محتوا' },
  { id: 'discounts', label: 'همه تخفیف‌ها (مرتب‌شده)' },
  { id: 'used', label: 'بخش گوشی‌های کارکرده تست‌شده' },
  { id: 'repair', label: 'بخش تعمیرات تخصصی' },
  { id: 'software', label: 'بخش خدمات نرم‌افزاری' },
  { id: 'product', label: 'محصول مشخص (نمایش سریع و قیمت)' },
];

export function buildDefaultBannerSlides(_products?: Product[]): CustomBannerSlide[] {
  return [
    {
      id: 'slide-banner-1',
      kind: 'brand',
      enabled: true,
      badgeText: 'فروشگاه حضوری پاناتل',
      title: 'موبایل سارانی؛ انتخاب مطمئن',
      subtitle: 'تست حضوری، اصالت کالا و مشاوره تخصصی',
      ctaLabel: 'مشاهده پرفروش‌ها',
      target: 'bestselling',
      imageSource: 'showroomGround',
      theme: 'dark',
    },
    {
      id: 'slide-banner-2',
      kind: 'promo',
      enabled: true,
      badgeText: 'اسپیکر و پارتی‌باکس',
      title: 'قدرت صدا برای هر دورهمی',
      subtitle: 'مدل‌های پرتابل، ایستاده و چمدانی',
      ctaLabel: 'خرید اسپیکر',
      target: 'speakers',
      imageSource: 'slideSpeakers',
      theme: 'cobalt',
    },
    {
      id: 'slide-banner-3',
      kind: 'promo',
      enabled: true,
      badgeText: 'اکسسوری روزمره',
      title: 'قاب، شارژر و کابل فست',
      subtitle: 'محافظت شیک و شارژ مطمئن گوشی',
      ctaLabel: 'لوازم جانبی',
      target: 'cases',
      imageSource: 'slideCases',
      theme: 'oak',
    },
    {
      id: 'slide-banner-4',
      kind: 'promo',
      enabled: true,
      badgeText: 'تولید محتوا و ولاگ',
      title: 'استودیو جیبی ولاگری',
      subtitle: 'رینگ‌لایت، گیمبال و میکروفون بی‌سیم',
      ctaLabel: 'تجهیزات محتوا',
      target: 'content',
      imageSource: 'slideRinglights',
      theme: 'dark',
    },
    {
      id: 'slide-banner-5',
      kind: 'promo',
      enabled: true,
      badgeText: 'طبقه دوم پاناتل',
      title: 'تعمیرات تخصصی موبایل',
      subtitle: 'قطعات اصلی، ضمانت و تحویل سریع',
      ctaLabel: 'ورود به تعمیرگاه',
      target: 'repair',
      imageSource: 'slideStairs',
      theme: 'stairs',
    },
  ];
}

export function loadBannerSlides(products: Product[]): CustomBannerSlide[] {
  try {
    const raw = localStorage.getItem(BANNER_SLIDES_STORAGE_KEY);
    if (!raw) return buildDefaultBannerSlides(products);
    const parsed = JSON.parse(raw) as CustomBannerSlide[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return buildDefaultBannerSlides(products);
    }
    const valid = parsed.filter(
      (s) => s && typeof s.id === 'string' && typeof s.title === 'string'
    );
    return valid.length > 0 ? valid : buildDefaultBannerSlides(products);
  } catch {
    return buildDefaultBannerSlides(products);
  }
}

export function saveBannerSlides(slides: CustomBannerSlide[]): boolean {
  try {
    localStorage.setItem(BANNER_SLIDES_STORAGE_KEY, JSON.stringify(slides));
    return true;
  } catch {
    return false;
  }
}

export function resolveBannerSlideImage(source?: string): string {
  return resolveBundledOrCustomImage(source, BUNDLED_IMAGES.showroomGround);
}
