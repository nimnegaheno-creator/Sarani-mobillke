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

// Bumped to v4 after removing the 3D tour section & button
export const BANNER_SLIDES_STORAGE_KEY = 'panatel_banner_slides_v4';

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
      badgeText: 'فروشگاه واقعی دوطبقه',
      title: 'خرید مطمئن موبایل، اسپیکر و جانبی از فروشگاه واقعی پاناتل',
      subtitle: 'تست حضوری کالا، گارانتی معتبر و مشاوره تخصصی پیش از خرید در موبایل سارانی.',
      ctaLabel: 'مشاهده پرفروش‌ها',
      target: 'bestselling',
      imageSource: 'showroomGround',
      theme: 'dark',
    },
    {
      id: 'slide-banner-2',
      kind: 'promo',
      enabled: true,
      badgeText: 'کابینت تخصصی صوتی',
      title: 'دنیای اسپیکر، پارتی‌باکس و مدل‌های چمدانی FEIYIPU',
      subtitle: 'کلکسیون کامل اسپیکر بلوتوثی، پرتابل و ایستاده LEDدار با امکان تست صدا در فروشگاه.',
      ctaLabel: 'خرید اسپیکر و صوتی',
      target: 'speakers',
      imageSource: 'slideSpeakers',
      theme: 'cobalt',
    },
    {
      id: 'slide-banner-3',
      kind: 'promo',
      enabled: true,
      badgeText: 'پرتکرارترین سفارش روزانه',
      title: 'قاب، شارژر، کابل فست و گلس اصل',
      subtitle: 'قاب‌های سیلیکونی رنگی و مگ‌سیف، آداپتور فست اورجینال و محافظ لنز دقیق برای مدل گوشی شما.',
      ctaLabel: 'تکمیل لوازم جانبی گوشی',
      target: 'cases',
      imageSource: 'slideCases',
      theme: 'oak',
    },
    {
      id: 'slide-banner-4',
      kind: 'promo',
      enabled: true,
      badgeText: 'برگ برنده ویترین',
      title: 'پکیج کامل تولید محتوا و ولاگینگ',
      subtitle: 'رینگ‌لایت حرفه‌ای، سه‌پایه، هولدر موبایل و میکروفون برای عکاسی و ضبط ویدیوی باکیفیت.',
      ctaLabel: 'تجهیزات تولید محتوا',
      target: 'content',
      imageSource: 'slideRinglights',
      theme: 'dark',
    },
    {
      id: 'slide-banner-5',
      kind: 'promo',
      enabled: true,
      badgeText: 'مرکز تخصصی طبقه دوم',
      title: 'تعمیرات تخصصی موبایل با ضمانت و تحویل سریع',
      subtitle: 'عیب‌یابی شفاف، قطعات اصلی و ثبت آنلاین درخواست با کد پیگیری آنی در کارگاه مجهز پاناتل.',
      ctaLabel: 'ثبت درخواست تعمیر',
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
