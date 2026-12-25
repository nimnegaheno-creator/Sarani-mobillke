import { BUNDLED_IMAGES } from '../utils/bundledAssets';

export type CategoryId =
  | 'phones-tablets'
  | 'speakers-audio'
  | 'headphones-handsfree'
  | 'cases-protectors'
  | 'chargers-cables'
  | 'smartwatch-straps'
  | 'content-holders'
  | 'pc-gaming'
  | 'cooling-gadgets';

export type PhoneModelFilter = 'all' | 'iphone' | 'samsung' | 'xiaomi';

export type VisualKind =
  | 'iphone'
  | 'android-phone'
  | 'feature-phone'
  | 'tablet'
  | 'partybox'
  | 'cylindrical-speaker'
  | 'subwoofer'
  | 'retro-gramophone'
  | 'retro-vehicle'
  | 'multi-speaker'
  | 'over-ear-headphones'
  | 'gaming-headset'
  | 'neckband'
  | 'tws-earbuds'
  | 'wired-earphones'
  | 'silicone-case'
  | 'magsafe-case'
  | 'lens-protector'
  | 'airpods-case'
  | 'fast-adapter'
  | 'wall-charger'
  | 'powerbank'
  | 'charging-stand'
  | 'cable-otg'
  | 'smartwatch'
  | 'ring-light'
  | 'gimbal-holder'
  | 'keyboard-mouse'
  | 'gamepad-fan'
  | 'bunny-fan'
  | 'cordless-vacuum';

export interface CategoryItem {
  id: CategoryId;
  title: string;
  shortTitle: string;
  subcategories: string[];
  iconName:
    | 'Smartphone'
    | 'Speaker'
    | 'Headphones'
    | 'ShieldCheck'
    | 'BatteryCharging'
    | 'Watch'
    | 'Video'
    | 'Gamepad2'
    | 'Wind';
}

export interface UsedInspectionReport {
  batteryHealth: string;
  cosmeticGrade: string;
  registryStatus: string;
  origin: string;
  testHours: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  variantPurchased: string;
  comment: string;
  verified: boolean;
}

export interface ProductQA {
  id: string;
  question: string;
  answer: string;
  askedBy: string;
}

export type SortOption =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'bestselling'
  | 'discount';

export type PriceRangeFilter =
  | 'all'
  | 'under-2m'
  | '2m-10m'
  | 'over-10m';

export interface ShippingOption {
  id: 'tehran-express' | 'nationwide-post' | 'in-store';
  label: string;
  eta: string;
  fee: number;
  freeThreshold?: number;
}

export interface PaymentOption {
  id: 'online' | 'cod-tehran' | 'installment';
  label: string;
  hint: string;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: 'tehran-express',
    label: 'ارسال با پیک شهری',
    eta: 'هماهنگی زمان و هزینه پس از ثبت سفارش',
    fee: 0,
  },
  {
    id: 'nationwide-post',
    label: 'ارسال پستی به سراسر کشور',
    eta: 'هماهنگی روش ارسال با فروشگاه',
    fee: 0,
  },
  {
    id: 'in-store',
    label: 'تحویل حضوری در فروشگاه موبایل سارانی (پاناتل)',
    eta: 'امکان بررسی حضوری در فروشگاه',
    fee: 0,
  },
];

export const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'online',
    label: 'کارت‌به‌کارت / هماهنگی آنلاین',
    hint: 'هماهنگی شماره کارت و تایید پرداخت در واتساپ',
  },
  {
    id: 'cod-tehran',
    label: 'پرداخت هنگام تحویل',
    hint: 'هماهنگی امکان پرداخت در محل با فروشگاه',
  },
  {
    id: 'installment',
    label: 'پرداخت حضوری در فروشگاه',
    hint: 'بررسی کالا و تسویه با کارت‌خوان در فروشگاه',
  },
];

export interface Product {
  id: string;
  title: string;
  englishTitle: string;
  categoryId: CategoryId;
  subcategory: string;
  brand: string;
  brandFilterKey: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  condition: 'new' | 'used';
  conditionLabel: string;
  conditionNote?: string;
  usedReport?: UsedInspectionReport;
  inStock?: boolean;
  stockCount?: number;
  costPrice?: number;
  isCustomProduct?: boolean;
  rating?: number;
  reviewCount?: number;
  salesScore?: number;
  variants: string[];
  specs: string[];
  techSpecs?: Record<string, string>;
  description: string;
  visualKind: VisualKind;
  imageUrl?: string;
  compatiblePhoneBrand?: 'iphone' | 'samsung' | 'xiaomi';
  featured?: boolean;
}

export type CatalogFilterCategory = CategoryId | 'all' | 'showcase';

export function isComparableProduct(product: Product): boolean {
  return (
    product.categoryId === 'phones-tablets' ||
    product.categoryId === 'speakers-audio'
  );
}

export function isShowcaseProduct(product: Product): boolean {
  if (product.condition === 'used') return false;
  return Boolean(
    (product.discountPercent && product.discountPercent > 0) || product.featured
  );
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'phones-tablets',
    title: 'گوشی موبایل و تبلت',
    shortTitle: 'موبایل و تبلت',
    subcategories: ['گوشی هوشمند', 'تبلت و آیپد', 'گوشی ساده و تاشو'],
    iconName: 'Smartphone',
  },
  {
    id: 'speakers-audio',
    title: 'اسپیکر و تجهیزات صوتی',
    shortTitle: 'اسپیکر و صوتی',
    subcategories: [
      'اسپیکر پرتابل',
      'پارتی‌باکس ایستاده',
      'ساندبار و رومیزی',
      'رادیو اسپیکر کلاسیک و دکوراتیو',
      'اسپیکر چندکاره',
    ],
    iconName: 'Speaker',
  },
  {
    id: 'headphones-handsfree',
    title: 'هدفون، هدست و هندزفری',
    shortTitle: 'هدفون و هندزفری',
    subcategories: [
      'ایرباد بی‌سیم TWS',
      'هدفون روگوشی',
      'هدست گیمینگ',
      'هندزفری گردنی',
      'تک‌گوش بلوتوث',
      'هندزفری سیمی',
    ],
    iconName: 'Headphones',
  },
  {
    id: 'cases-protectors',
    title: 'قاب، محافظ لنز و کاور',
    shortTitle: 'قاب و محافظ لنز',
    subcategories: [
      'قاب سیلیکونی و مگ‌سیف',
      'محافظ لنز دوربین',
      'کاور ایرپاد',
      'آویز و بند موبایل',
    ],
    iconName: 'ShieldCheck',
  },
  {
    id: 'chargers-cables',
    title: 'شارژر، پاوربانک و کابل',
    shortTitle: 'شارژر و پاوربانک',
    subcategories: [
      'آداپتور دیواری و فندکی',
      'پاوربانک',
      'استند شارژ ۳ کاره',
      'کابل شارژ و دیتا',
      'تبدیل AUX و OTG',
    ],
    iconName: 'BatteryCharging',
  },
  {
    id: 'smartwatch-straps',
    title: 'ساعت هوشمند و لوازم جانبی',
    shortTitle: 'ساعت هوشمند',
    subcategories: ['ساعت هوشمند', 'بند فلزی و سیلیکونی'],
    iconName: 'Watch',
  },
  {
    id: 'content-holders',
    title: 'تجهیزات تولید محتوا و هولدر',
    shortTitle: 'تولید محتوا و هولدر',
    subcategories: [
      'رینگ‌لایت دایره‌ای و هلالی',
      'سه‌پایه و بازویی رومیزی',
      'گیمبال موبایل',
      'هولدر خودرویی',
    ],
    iconName: 'Video',
  },
  {
    id: 'pc-gaming',
    title: 'لوازم جانبی کامپیوتر و گیمینگ',
    shortTitle: 'کامپیوتر و گیمینگ',
    subcategories: ['کیبورد', 'ماوس', 'دسته بازی', 'فن کامپیوتر'],
    iconName: 'Gamepad2',
  },
  {
    id: 'cooling-gadgets',
    title: 'گجت‌های کاربردی و خنک‌کننده',
    shortTitle: 'گجت‌های کاربردی',
    subcategories: ['مینی‌پنکه دستی و رومیزی', 'جاروبرقی دستی شارژی'],
    iconName: 'Wind',
  },
];

export const BRAND_FILTERS: string[] = [
  'همه',
  'Apple',
  'Samsung',
  'Huawei',
  'Xiaomi / POCO',
  'JBL',
  'Yesido',
  'Mcdodo',
  'Energizer',
  'Kingstar',
  'O2',
  'NDR',
  'Hoosh',
];

export const SHOWCASE_BRANDS: { name: string; tagline: string }[] = [
  { name: 'Apple', tagline: 'آیفون، آیپد، ایرپاد و شارژر اورجینال' },
  { name: 'Samsung', tagline: 'گوشی، آداپتور ۴۵ وات و قاب سیلیکونی' },
  { name: 'Huawei', tagline: 'گوشی، ساعت هوشمند و لوازم جانبی هواوی' },
  { name: 'Xiaomi', tagline: 'گوشی‌های اقتصادی و گجت هوشمند' },
  { name: 'POCO', tagline: 'سری محبوب M و C با کارایی بالا' },
  { name: 'JBL', tagline: 'هدفون روگوشی و صدای فراگیر' },
  { name: 'Yesido', tagline: 'کابل، هولدر و تبدیل OTG' },
  { name: 'Mcdodo', tagline: 'ایرباد، هندزفری و کابل فست' },
  { name: 'Energizer', tagline: 'پاوربانک‌های باکیفیت و ایمن' },
  { name: 'Kingstar', tagline: 'شارژر دیواری و لوازم جانبی' },
  { name: 'O2', tagline: 'هندزفری گردنی و سیمی بادوام' },
  { name: 'Oxygen', tagline: 'آداپتور و تجهیزات شارژ مطمئن' },
  { name: 'Kitu', tagline: 'تبدیل‌های صدا و رابط هوشمند' },
  { name: 'TCO', tagline: 'کاور ایرپاد و اکسسوری محافظتی' },
  { name: 'NDR', tagline: 'پارتی‌باکس ایستاده و اسپیکر قدرتمند' },
  { name: 'Hoosh', tagline: 'کیبورد و تجهیزات جانبی کامپیوتر' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'iphone-16-pro-demo',
    title: 'گوشی موبایل اپل آیفون ۱۶ پرو',
    englishTitle: 'Apple iPhone 16 Pro',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی هوشمند',
    brand: 'Apple',
    brandFilterKey: 'Apple',
    price: 89500000,
    originalPrice: 93000000,
    discountPercent: 4,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['تیتانیوم صحرایی - ۲۵۶ گیگابایت', 'تیتانیوم مشکی - ۲۵۶ گیگابایت', 'تیتانیوم طبیعی - ۵۱۲ گیگابایت'],
    specs: ['نمایشگر ۶.۳ اینچ ProMotion', 'تراشه قدرتمند A18 Pro', 'دوربین سه‌گانه ۴۸ مگاپیکسلی'],
    techSpecs: {
      'نمایشگر': '۶.۳ اینچ LTPO Super Retina XDR OLED · ۱۲۰ هرتز',
      'پردازنده و تراشه': 'Apple A18 Pro (۳ نانومتری)',
      'حافظه و رم': '۲۵۶ / ۵۱۲ گیگابایت · ۸ گیگابایت رم',
      'دوربین': 'سه‌گانه ۴۸ + ۴۸ + ۱۲ مگاپیکسل (زوم اپتیکال ۵x)',
      'باتری و شارژ': '۳۵۸۲ میلی‌آمپر · شارژ سریع + MagSafe بی‌سیم',
      'شبکه و ارتباطات': '5G · Wi-Fi 7 · USB-C · بلوتوث ۵.۳',
    },
    description: 'آیفون ۱۶ پرو با بدنه تیتانیومی و نمایشگر ProMotion. برای استعلام قیمت و موجودی روز با فروشگاه هماهنگ کنید.',
    visualKind: 'iphone',
    imageUrl: BUNDLED_IMAGES.prodIphone16Pro,
    featured: true,
  },
  {
    id: 'xiaomi-redmi-14c',
    title: 'گوشی موبایل شیائومی Redmi 14C ظرفیت ۲۵۶ گیگابایت',
    englishTitle: 'Xiaomi Redmi 14C 256GB',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی هوشمند',
    brand: 'Xiaomi',
    brandFilterKey: 'Xiaomi / POCO',
    price: 8450000,
    originalPrice: 8900000,
    discountPercent: 5,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی نیمه‌شب - ۲۵۶/۸ گیگ', 'آبی ستاره‌ای - ۲۵۶/۸ گیگ', 'سبز مریم‌گلی - ۱۲۸/۶ گیگ'],
    specs: ['نمایشگر ۱۲۰ هرتز ۶.۸۸ اینچ', 'دوربین اصلی ۵۰ مگاپیکسل', 'باتری ۵۱۶۰ میلی‌آمپر'],
    techSpecs: {
      'نمایشگر': '۶.۸۸ اینچ IPS LCD · ۱۲۰ هرتز',
      'پردازنده و تراشه': 'MediaTek Helio G81 Ultra',
      'حافظه و رم': '۱۲۸ / ۲۵۶ گیگابایت · ۶ / ۸ گیگابایت رم',
      'دوربین': 'اصلی ۵۰ مگاپیکسل + سلفی ۱۳ مگاپیکسل',
      'باتری و شارژ': '۵۱۶۰ میلی‌آمپر · شارژ ۱۸ وات Type-C',
      'شبکه و ارتباطات': '4G LTE · دو سیم‌کارت · جک ۳.۵ میلی‌متری',
    },
    description: 'گوشی اقتصادی و خوش‌ساخت شیائومی مناسب استفاده روزمره، وب‌گردی و عکاسی با صفحه‌نمایش بزرگ و روان.',
    visualKind: 'android-phone',
    featured: true,
  },
  {
    id: 'poco-m7',
    title: 'گوشی موبایل پوکو POCO M7 نسخه 5G',
    englishTitle: 'POCO M7 5G',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی هوشمند',
    brand: 'POCO',
    brandFilterKey: 'Xiaomi / POCO',
    price: 11800000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی گرافیتی - ۲۵۶/۸ گیگ', 'سبز نعنایی - ۲۵۶/۸ گیگ'],
    specs: ['پشتیبانی از شبکه 5G', 'شارژ سریع ۳۳ وات', 'پردازنده بهینه برای اجرای بازی'],
    techSpecs: {
      'نمایشگر': '۶.۸۸ اینچ IPS LCD · ۱۲۰ هرتز HD+/FHD+',
      'پردازنده و تراشه': 'Snapdragon 4 Gen 2 (۴ نانومتری)',
      'حافظه و رم': '۲۵۶ گیگابایت · ۸ گیگابایت رم',
      'دوربین': 'اصلی ۵۰ مگاپیکسل با هوش مصنوعی',
      'باتری و شارژ': '۵۱۶۰ میلی‌آمپر · شارژ سریع ۳۳ وات',
      'شبکه و ارتباطات': '5G · Wi-Fi دو بانده · بلوتوث ۵.۳',
    },
    description: 'انتخابی هوشمندانه در رده میان‌رده با طراحی مدرن ماژول دوربین و باتری قدرتمند برای یک روز پرکار.',
    visualKind: 'android-phone',
  },
  {
    id: 'poco-c75',
    title: 'گوشی موبایل پوکو POCO C75 ظرفیت ۲۵۶ گیگابایت',
    englishTitle: 'POCO C75 256GB',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی هوشمند',
    brand: 'POCO',
    brandFilterKey: 'Xiaomi / POCO',
    price: 8650000,
    originalPrice: 9100000,
    discountPercent: 5,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی مات - ۲۵۶/۸ گیگ', 'طلایی - ۲۵۶/۸ گیگ', 'سبز - ۱۲۸/۶ گیگ'],
    specs: ['حافظه داخلی ۲۵۶ گیگابایت', 'صفحه‌نمایش ۶.۸۸ اینچ ۱۲۰ هرتز', 'حسگر اثر انگشت کنار بدنه'],
    techSpecs: {
      'نمایشگر': '۶.۸۸ اینچ IPS LCD · ۱۲۰ هرتز',
      'پردازنده و تراشه': 'MediaTek Helio G81 Ultra',
      'حافظه و رم': '۱۲۸ / ۲۵۶ گیگابایت · ۶ / ۸ گیگابایت رم',
      'دوربین': 'دوگانه ۵۰ مگاپیکسل + سلفی ۱۳ مگاپیکسل',
      'باتری و شارژ': '۵۱۶۰ میلی‌آمپر · شارژ ۱۸ وات',
      'شبکه و ارتباطات': '4G · NFC (بسته به ریجن) · جک ۳.۵ میلی‌متری',
    },
    description: 'محبوب‌ترین گوشی اقتصادی سری C پوکو با بدنه دو رنگ جذاب و فضای ذخیره‌سازی بسیار مناسب.',
    visualKind: 'android-phone',
  },
  {
    id: 'poco-c71',
    title: 'گوشی موبایل پوکو POCO C71 ظرفیت ۱۲۸ گیگابایت',
    englishTitle: 'POCO C71 128GB',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی هوشمند',
    brand: 'POCO',
    brandFilterKey: 'Xiaomi / POCO',
    price: 6950000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    inStock: false,
    variants: ['مشکی کلاسیک - ۱۲۸/۴ گیگ', 'آبی یخی - ۱۲۸/۴ گیگ'],
    specs: ['طراحی سبک و خوش‌دست', 'دو سیم‌کارت همزمان', 'باتری بادوام ۵۰۰۰ میلی‌آمپر'],
    techSpecs: {
      'نمایشگر': '۶.۷۴ اینچ IPS LCD · ۹۰ هرتز',
      'پردازنده و تراشه': 'پردازنده هشت‌هسته‌ای اقتصادی',
      'حافظه و رم': '۱۲۸ گیگابایت · ۴ گیگابایت رم',
      'دوربین': 'اصلی ۳۲ مگاپیکسل + سلفی ۸ مگاپیکسل',
      'باتری و شارژ': '۵۰۰۰ میلی‌آمپر · شارژ ۱۸ وات Type-C',
      'شبکه و ارتباطات': '4G LTE · دو سیم‌کارت + درگاه میکرو SD',
    },
    description: 'گزینه‌ای اقتصادی و مطمئن برای تماس، پیام‌رسان‌ها و کارهای روزانه با گارانتی ۱۸ ماهه.',
    visualKind: 'android-phone',
  },
  {
    id: 'samsung-galaxy-a17',
    title: 'گوشی موبایل سامسونگ Galaxy A17 ظرفیت ۱۲۸ گیگابایت',
    englishTitle: 'Samsung Galaxy A17',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی هوشمند',
    brand: 'Samsung',
    brandFilterKey: 'Samsung',
    price: 12900000,
    originalPrice: 13600000,
    discountPercent: 5,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی - ۱۲۸/۶ گیگ', 'سرمه‌ای تیره - ۲۵۶/۸ گیگ', 'نقره‌ای - ۱۲۸/۶ گیگ'],
    specs: ['نمایشگر Super AMOLED شفاف', 'دوربین سه‌گانه ۵۰ مگاپیکسل', 'آپدیت نرم‌افزاری بلندمدت'],
    techSpecs: {
      'نمایشگر': '۶.۷ اینچ Super AMOLED · ۹۰ هرتز FHD+',
      'پردازنده و تراشه': 'پردازنده ۸ هسته‌ای Exynos / Helio',
      'حافظه و رم': '۱۲۸ / ۲۵۶ گیگابایت · ۶ / ۸ گیگابایت رم',
      'دوربین': 'سه‌گانه ۵۰ + ۵ + ۲ مگاپیکسل + سلفی ۱۳',
      'باتری و شارژ': '۵۰۰۰ میلی‌آمپر · شارژ سریع ۲۵ وات',
      'شبکه و ارتباطات': '4G / 5G · One UI · تایپ‌سی',
    },
    description: 'عضو جدید سری پرفروش A سامسونگ با کیفیت تصویر درخشان، رابط کاربری One UI روان و باتری پرقدرت.',
    visualKind: 'android-phone',
    featured: true,
  },
  {
    id: 'classic-flip-phone',
    title: 'گوشی ساده و تاشو کلاسیک دو سیم‌کارت',
    englishTitle: 'Classic Flip Feature Phone Dual SIM',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی ساده و تاشو',
    brand: 'Nokia / Classic',
    brandFilterKey: 'همه',
    price: 2150000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['تاشو مشکی متالیک', 'ساده دکمه‌ای سرمه‌ای'],
    specs: ['منوی فارسی کامل', 'آنتن‌دهی بسیار قوی', 'شارژدهی چندروزه با یک بار شارژ'],
    techSpecs: {
      'نمایشگر': '۲.۴ تا ۲.۸ اینچ رنگی با فونت درشت',
      'پردازنده و تراشه': 'سیستم‌عامل کلاسیک سبک و پایدار',
      'حافظه و رم': 'پشتیبانی از کارت حافظه تا ۳۲ گیگابایت',
      'دوربین': 'دوربین VGA جهت ثبت عکس‌های فوری',
      'باتری و شارژ': '۱۴۵۰ میلی‌آمپر · نگهداری شارژ چندروزه',
      'شبکه و ارتباطات': 'دو سیم‌کارت · رادیو FM بی‌سیم · چراغ قوه',
    },
    description: 'گوشی دکمه‌ای و تاشو با فونت خوانا و صدای مکالمه شفاف، مناسب گوشی دوم یا استفاده سالمندان.',
    visualKind: 'feature-phone',
  },
  {
    id: 'ipad-tablet-new',
    title: 'تبلت و آیپد اپل سری ۱۰ (Wi-Fi ظرفیت ۶۴ گیگابایت)',
    englishTitle: 'Apple iPad 10th Gen Wi-Fi 64GB',
    categoryId: 'phones-tablets',
    subcategory: 'تبلت و آیپد',
    brand: 'Apple',
    brandFilterKey: 'Apple',
    price: 28400000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['نقره‌ای - ۶۴ گیگ', 'آبی - ۶۴ گیگ', 'صورتی - ۲۵۶ گیگ'],
    specs: ['نمایشگر ۱۰.۹ اینچ Liquid Retina', 'پورت USB-C استاندارد', 'پشتیبانی از قلم هوشمند'],
    techSpecs: {
      'نمایشگر': '۱۰.۹ اینچ Liquid Retina IPS',
      'پردازنده و تراشه': 'Apple A14 Bionic (۶ هسته‌ای)',
      'حافظه و رم': '۶۴ / ۲۵۶ گیگابایت · ۴ گیگابایت رم',
      'دوربین': 'عقب ۱۲ مگاپیکسل 4K + سلفی ۱۲ مگاپیکسل افقی',
      'باتری و شارژ': 'تا ۱۰ ساعت وب‌گردی و ویدیو · USB-C',
      'شبکه و ارتباطات': 'Wi-Fi 6 · بلوتوث ۵.۲ · پشتیبانی Apple Pencil',
    },
    description: 'آیپد همه‌کاره برای مطالعه، طراحی، تماشای فیلم و کارهای دانشجویی با بدنه یکپارچه آلومینیومی.',
    visualKind: 'tablet',
  },
  {
    id: 'ndr-partybox-speaker',
    title: 'اسپیکر ایستاده پارتی‌باکس NDR همراه با میکروفون بی‌سیم',
    englishTitle: 'NDR PartyBox Portable Speaker Wireless Mic',
    categoryId: 'speakers-audio',
    subcategory: 'پارتی‌باکس ایستاده',
    brand: 'NDR',
    brandFilterKey: 'NDR',
    price: 7850000,
    originalPrice: 8700000,
    discountPercent: 10,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['تک ووفر ۸ اینچ مشکی', 'جفت ووفر ۱۰ اینچ RGB'],
    specs: ['نورپردازی رقص نور هماهنگ با ریتم', 'ورودی میکروفون، گیتار، USB و بلوتوث', 'باطری شارژی قابل حمل چرخ‌دار'],
    techSpecs: {
      'نوع اسپیکر': 'پارتی‌باکس ایستاده چرخ‌دار حرفه‌ای',
      'توان و درایور': 'ووفر ۸ یا ۱۰ اینچ پرقدرت + توییتر شفاف',
      'اتصالات و ورودی‌ها': 'بلوتوث · USB · TF Card · AUX · ورودی میکروفون و گیتار',
      'باتری و تغذیه': 'باتری شارژی ظرفیت بالا + برق مستقیم',
      'امکانات ویژه': 'میکروفون بی‌سیم همراه، رقص نور RGB و ریموت کنترل',
    },
    description: 'پارتی‌باکس پرقدرت NDR مناسب مهمانی‌ها، فضاهای باز و مراسم‌ها با بیس کوبنده و میکروفون بی‌سیم همراه.',
    visualKind: 'partybox',
    imageUrl: BUNDLED_IMAGES.prodNdrPartybox,
    featured: true,
  },
  {
    id: 'white-leather-cylinder-speaker',
    title: 'اسپیکر بلوتوثی پرتابل استوانه‌ای طرح چرمی سفید',
    englishTitle: 'White Leather Cylinder Bluetooth Speaker',
    categoryId: 'speakers-audio',
    subcategory: 'اسپیکر پرتابل',
    brand: 'NDR',
    brandFilterKey: 'NDR',
    price: 1980000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['سفید طرح چرم با بند چرمی', 'مشکی بافت کلاسیک'],
    specs: ['روکش طرح چرم دست‌دوز شیک', 'پخش شفاف استریو ۳۶۰ درجه', 'درگاه Type-C، مموری کارت و AUX'],
    techSpecs: {
      'نوع اسپیکر': 'پرتابل استوانه‌ای روکش طرح چرم',
      'توان و درایور': 'صدای استریو ۳۶۰ درجه با بیس متعادل',
      'اتصالات و ورودی‌ها': 'بلوتوث ۵.۰ · فلش USB · مموری TF · AUX',
      'باتری و تغذیه': 'باتری لیتیومی شارژی با درگاه Type-C',
      'امکانات ویژه': 'بند حمل چرمی مقاوم و طراحی لوکس رومیزی',
    },
    description: 'اسپیکر پرتابل خوش‌استایل با بدنه طرح چرمی سفید و بند حمل مقاوم، ترکیبی از زیبایی دکوراتیو و صدای شفاف.',
    visualKind: 'cylindrical-speaker',
    imageUrl: BUNDLED_IMAGES.partyboxSpeaker,
  },
  {
    id: 'xbass-subwoofer-2-1',
    title: 'اسپیکر رومیزی X-BASS و سیستم ۲.۱ ساب‌ووفر قدرتمند',
    englishTitle: 'X-BASS 2.1 Subwoofer Desktop Speaker',
    categoryId: 'speakers-audio',
    subcategory: 'ساندبار و رومیزی',
    brand: 'NDR',
    brandFilterKey: 'NDR',
    price: 3250000,
    originalPrice: 3600000,
    discountPercent: 10,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['سیستم ۲.۱ مشکی مات', 'ساندبار رومیزی X-BASS'],
    specs: ['ساب‌ووفر مجزا با بیس عمیق', 'دو باند رومیزی استریو', 'کنترل ولوم و بیس روی بدنه'],
    techSpecs: {
      'نوع اسپیکر': 'سیستم سه‌تکه ۲.۱ رومیزی با ساب‌ووفر',
      'توان و درایور': 'ساب‌ووفر مجزای X-BASS + دو اسپیکر جانبی',
      'اتصالات و ورودی‌ها': 'بلوتوث · کابل AUX · USB · ورودی کارت حافظه',
      'باتری و تغذیه': 'برق شهری مستقیم AC برای توان مداوم',
      'امکانات ویژه': 'ولوم تنظیم مجزای بیس و تریبل روی ساب‌ووفر',
    },
    description: 'مناسب میز کامپیوتر، تلویزیون و اتاق کار؛ صدای تفکیک‌شده با بیس تقویت‌شده X-BASS.',
    visualKind: 'subwoofer',
  },
  {
    id: 'classic-gramophone-radio',
    title: 'رادیو اسپیکر کلاسیک و دکوراتیو طرح گرامافون چوبی',
    englishTitle: 'Retro Wooden Gramophone Bluetooth Radio Speaker',
    categoryId: 'speakers-audio',
    subcategory: 'رادیو اسپیکر کلاسیک و دکوراتیو',
    brand: 'NDR',
    brandFilterKey: 'NDR',
    price: 2650000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['چوب گردویی با شیپور برنجی', 'چوب فندقی کلاسیک'],
    specs: ['رادیو FM/AM با آنتن گیرنده قوی', 'بلوتوث داخلی نسخه ۵.۰', 'بدنه باکیفیت مناسب دکوراسیون منزل'],
    techSpecs: {
      'نوع اسپیکر': 'رادیو اسپیکر وینتیج طرح گرامافون',
      'توان و درایور': 'اسپیکر داخلی گرم و واضح برای فضاهای خانگی',
      'اتصالات و ورودی‌ها': 'رادیو FM/AM/SW · بلوتوث ۵.۰ · USB · TF',
      'باتری و تغذیه': 'باتری شارژی داخلی + شارژر USB',
      'امکانات ویژه': 'بدنه چوبی دکوراتیو همراه با شیپور برنجی کلاسیک',
    },
    description: 'هدیه و دکوری خاص برای علاقه‌مندان به سبک وینتیج؛ ظاهر گرامافون قدیمی همراه با امکانات پخش بی‌سیم مدرن.',
    visualKind: 'retro-gramophone',
  },
  {
    id: 'classic-car-moto-radio',
    title: 'رادیو اسپیکر دکوراتیو طرح ماشین و موتورسیکلت کلاسیک',
    englishTitle: 'Vintage Car Motorcycle Bluetooth Radio Speaker',
    categoryId: 'speakers-audio',
    subcategory: 'رادیو اسپیکر کلاسیک و دکوراتیو',
    brand: 'NDR',
    brandFilterKey: 'NDR',
    price: 1890000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    inStock: false,
    variants: ['طرح خودرو کلاسیک قرمز', 'طرح موتورسیکلت وینتیج مشکی'],
    specs: ['چراغ LED جلو در زمان پخش', 'پشتیبانی از بلوتوث، فلش و رم', 'باتری شارژی قابل حمل'],
    techSpecs: {
      'نوع اسپیکر': 'رادیو اسپیکر فانتزی و کلکسیونی',
      'توان و درایور': 'اسپیکر پرتابل با وضوح صدای بالا',
      'اتصالات و ورودی‌ها': 'بلوتوث · رادیو FM · فلش USB · رم میکرو',
      'باتری و تغذیه': 'باتری شارژی قابل تعویض لیتیومی',
      'امکانات ویژه': 'طراحی ماکت خودرو/موتور و چراغ‌های LED روشن',
    },
    description: 'اسپیکر کلکسیونی و فانتزی با جزئیات ظریف خودرو و موتور کلاسیک و کیفیت صدای غافلگیرکننده.',
    visualKind: 'retro-vehicle',
  },
  {
    id: 'speaker-4in1-multi',
    title: 'اسپیکر چندکاره 4IN1 SPEAKER (اسپیکر، ساعت، شارژر و چراغ خواب)',
    englishTitle: 'Yesido 4in1 Wireless Charger Clock RGB Speaker',
    categoryId: 'speakers-audio',
    subcategory: 'اسپیکر چندکاره',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 2100000,
    originalPrice: 2380000,
    discountPercent: 12,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['سفید مینیمال', 'مشکی مات'],
    specs: ['شارژر بی‌سیم ۱۵ وات روی بدنه', 'ساعت دیجیتال و آلارم رومیزی', 'نورپردازی ملایم RGB کنار تخت'],
    techSpecs: {
      'نوع اسپیکر': 'گجت رومیزی هوشمند ۴ کاره',
      'توان و درایور': 'اسپیکر بلوتوثی ملایم مناسب اتاق خواب و میز کار',
      'اتصالات و ورودی‌ها': 'بلوتوث ۵.۲ · AUX · تایپ‌سی · پد شارژ بی‌سیم',
      'باتری و تغذیه': 'تغذیه USB-C فست + باتری داخلی ساعت',
      'امکانات ویژه': 'شارژر وایرلس ۱۵ وات، ساعت آلارم‌دار و چراغ خواب RGB',
    },
    description: 'دستگاه هوشمند ۴ کاره برای میز کنار تخت یا میز کار که اسپیکر بلوتوثی، چراغ خواب و شارژر بی‌سیم را یکجا دارد.',
    visualKind: 'multi-speaker',
  },
  {
    id: 'jbl-over-ear-headphones',
    title: 'هدفون بی‌سیم روگوشی JBL سری Tune',
    englishTitle: 'JBL Tune Wireless Over-Ear Headphones',
    categoryId: 'headphones-handsfree',
    subcategory: 'هدفون روگوشی',
    brand: 'JBL',
    brandFilterKey: 'JBL',
    price: 4350000,
    originalPrice: 4850000,
    discountPercent: 10,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی مات', 'سفید صدفی', 'آبی تیره'],
    specs: ['صدای Pure Bass اختصاصی JBL', 'تا ۵۰ ساعت شارژدهی مداوم', 'طراحی تاشو و بالشتک‌های نرم'],
    description: 'هدفون روگوشی سبک و باکیفیت با بیس قدرتمند و اتصال همزمان به دو دستگاه از طریق بلوتوث ۵.۳.',
    visualKind: 'over-ear-headphones',
    imageUrl: BUNDLED_IMAGES.prodJblHeadphones,
    featured: true,
  },
  {
    id: 'gaming-headset-pro',
    title: 'هدست گیمینگ حرفه‌ای (Gaming Headset) با میکروفون حذف نویز',
    englishTitle: 'Hoosh Pro 7.1 RGB Gaming Headset',
    categoryId: 'headphones-handsfree',
    subcategory: 'هدست گیمینگ',
    brand: 'Hoosh',
    brandFilterKey: 'Hoosh',
    price: 2290000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی با نورپردازی آبی', 'مشکی با نورپردازی نارنجی'],
    specs: ['صدای فراگیر ۷.۱ کانال', 'میکروفون منعطف با حذف نویز محیط', 'جک ۳.۵ میلی‌متری + USB'],
    description: 'هدست گیمینگ راحت برای ساعت‌های طولانی بازی روی کامپیوتر، کنسول و موبایل با تفکیک دقیق صدای پا.',
    visualKind: 'gaming-headset',
  },
  {
    id: 'o2-e12-neckband',
    title: 'هندزفری گردنی بلوتوثی O2 مدل E12',
    englishTitle: 'O2 E12 Bluetooth Neckband Earphones',
    categoryId: 'headphones-handsfree',
    subcategory: 'هندزفری گردنی',
    brand: 'O2',
    brandFilterKey: 'O2',
    price: 890000,
    originalPrice: 990000,
    discountPercent: 10,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی', 'سرمه‌ای'],
    specs: ['سری‌های مگنتی ضد گره', 'مکالمه واضح در محیط‌های شلوغ', 'باتری با ماندگاری بالا'],
    description: 'هندزفری گردنی سبک و انعطاف‌پذیر O2 مدل E12 مناسب مکالمه‌های روزانه، ورزش و رانندگی.',
    visualKind: 'neckband',
  },
  {
    id: 'tws-mcdodo-o2',
    title: 'ایرباد بی‌سیم TWS برند Mcdodo / O2 با کیس شارژ شفاف',
    englishTitle: 'Mcdodo Transparent Case TWS Earbuds',
    categoryId: 'headphones-handsfree',
    subcategory: 'ایرباد بی‌سیم TWS',
    brand: 'Mcdodo',
    brandFilterKey: 'Mcdodo',
    price: 1650000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مدل Mcdodo مشکی', 'مدل O2 سفید'],
    specs: ['کنترل لمسی موسیقی و تماس', 'تاخیر کم در بازی و ویدیو', 'درگاه شارژ سریع Type-C'],
    description: 'ایرباد بی‌سیم با طراحی ارگونومیک داخل گوشی و اتصال خودکار بلافاصله پس از باز کردن درب کیس.',
    visualKind: 'tws-earbuds',
    imageUrl: BUNDLED_IMAGES.jblHeadphones,
  },
  {
    id: 'wired-earphones-apple-mcdodo-o2',
    title: 'هندزفری سیمی اورجینال Apple / Mcdodo / O2',
    englishTitle: 'Apple Mcdodo Wired Earphones USB-C Lightning',
    categoryId: 'headphones-handsfree',
    subcategory: 'هندزفری سیمی',
    brand: 'Apple / Mcdodo',
    brandFilterKey: 'Apple',
    price: 780000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['جک ۳.۵ میلی‌متری O2', 'سوکت Type-C برند Mcdodo', 'سوکت Lightning اپل'],
    specs: ['میکروفون باکیفیت روی سیم', 'کابل مقاوم در برابر کشش', 'صدای متعادل بدون افت کیفیت'],
    description: 'مجموعه هندزفری‌های سیمی با درگاه‌های لایتنینگ، تایپ‌سی و جک ۳.۵ مناسب انواع گوشی و لپ‌تاپ.',
    visualKind: 'wired-earphones',
  },
  {
    id: 'samsung-silicone-cover',
    title: 'قاب سیلیکونی اورجینال Samsung (Silicone Cover) داخل مخمل',
    englishTitle: 'Samsung Original Silicone Cover Case',
    categoryId: 'cases-protectors',
    subcategory: 'قاب سیلیکونی و مگ‌سیف',
    brand: 'Samsung',
    brandFilterKey: 'Samsung',
    price: 480000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['آبی یخی - سری A و S', 'مشکی مات - سری A و S', 'سبز زیتونی - سری A و S'],
    specs: ['آستر میکروفایبر ضد خط و خش', 'ضخامت استاندارد و لبه محافظ دوربین', 'پاک‌شوندگی آسان لکه و جوهر'],
    description: 'قاب سیلیکونی با لمس نرم و پوشش کامل دکمه‌ها و لبه‌های گوشی‌های سامسونگ سری A و S.',
    visualKind: 'silicone-case',
    compatiblePhoneBrand: 'samsung',
    imageUrl: BUNDLED_IMAGES.casesChargers,
  },
  {
    id: 'iphone-magsafe-case',
    title: 'قاب مگ‌سیف اورجینال آیفون (شفاف و سیلیکونی مات)',
    englishTitle: 'Apple iPhone MagSafe Clear Silicone Case',
    categoryId: 'cases-protectors',
    subcategory: 'قاب سیلیکونی و مگ‌سیف',
    brand: 'Apple',
    brandFilterKey: 'Apple',
    price: 690000,
    originalPrice: 790000,
    discountPercent: 13,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['شفاف ضد زردشدگی (آیفون ۱۳ تا ۱۶)', 'سیلیکونی مگ‌سیف سرمه‌ای', 'سیلیکونی مگ‌سیف مشکی'],
    specs: ['مگنت قوی سازگار با شارژر MagSafe', 'محافظت چهارگوشه در برابر ضربه', 'برش دقیق پورت و کلیدهای دوربین'],
    description: 'قاب مگ‌سیف با حلقه مغناطیسی استاندارد برای اتصال محکم پاوربانک و استند شارژ بی‌سیم.',
    visualKind: 'magsafe-case',
    compatiblePhoneBrand: 'iphone',
    imageUrl: BUNDLED_IMAGES.prodIphoneMagsafeCase,
  },
  {
    id: 'xiaomi-silicone-shield-case',
    title: 'قاب محافظ سیلیکونی و ضدضربه مخصوص گوشی‌های شیائومی و پوکو',
    englishTitle: 'Xiaomi POCO Silicone Shockproof Case',
    categoryId: 'cases-protectors',
    subcategory: 'قاب سیلیکونی و مگ‌سیف',
    brand: 'Xiaomi',
    brandFilterKey: 'Xiaomi / POCO',
    price: 390000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی مات - Redmi Note / 14C', 'آبی دودی - POCO M7 / C75'],
    specs: ['پوشش برجسته اطراف دوربین', 'مقاوم در برابر اثر انگشت', 'جنس انعطاف‌پذیر TPU و سیلیکون'],
    description: 'قاب خوش‌ساخت و مقاوم برای سری ردمی و پوکو جهت جلوگیری از آسیب‌های روزمره.',
    visualKind: 'silicone-case',
    compatiblePhoneBrand: 'xiaomi',
  },
  {
    id: 'iphone-lens-protector',
    title: 'محافظ لنز دوربین آیفون (گلس لنز حلقه‌ای تکی و یکپارچه)',
    englishTitle: 'Yesido iPhone Camera Lens Protector Ring',
    categoryId: 'cases-protectors',
    subcategory: 'محافظ لنز دوربین',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 340000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['تیتانیوم طبیعی (مدل‌های پرو)', 'مشکی مات', 'شفاف برای آیفون پایه و سامسونگ/شیائومی'],
    specs: ['شیشه سکوریت 9H ضد خش', 'بدون افت کیفیت عکس و فلاش در شب', 'نصب آسان همراه با پد تمیزکننده'],
    description: 'محافظ لنز دقیق با فریم آلومینیومی همرنگ بدنه گوشی جهت محافظت کامل از لنزهای حساس دوربین.',
    visualKind: 'lens-protector',
    compatiblePhoneBrand: 'iphone',
    imageUrl: BUNDLED_IMAGES.casesChargers,
  },
  {
    id: 'samsung-xiaomi-lens-glass',
    title: 'گلس محافظ لنز دوربین مخصوص سامسونگ سری A/S و شیائومی',
    englishTitle: 'Kingstar Samsung Xiaomi Tempered Lens Glass',
    categoryId: 'cases-protectors',
    subcategory: 'محافظ لنز دوربین',
    brand: 'Kingstar',
    brandFilterKey: 'Kingstar',
    price: 260000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['Samsung A17 / A55', 'Xiaomi Redmi 14C / POCO C75'],
    specs: ['شفافیت ۹۹ درصدی تصویر', 'چسبندگی قدرتمند بدون حباب', 'ضخامت بسیار کم و هماهنگ با قاب'],
    description: 'محافظ شیشه‌ای مقاوم برای لنزهای گوشی سامسونگ و شیائومی با نصب سریع و تمیز.',
    visualKind: 'lens-protector',
    compatiblePhoneBrand: 'samsung',
  },
  {
    id: 'tco-airpods-case',
    title: 'کاور سیلیکونی ایرپاد TCO مدل‌های 3203 و 3206 به همراه کارابین',
    englishTitle: 'TCO Silicone AirPods Case Carabiner 3203',
    categoryId: 'cases-protectors',
    subcategory: 'کاور ایرپاد',
    brand: 'TCO',
    brandFilterKey: 'همه',
    price: 295000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مدل TCO 3203 - سرمه‌ای', 'مدل TCO 3206 - سبز پاستلی', 'مشکی کلاسیک'],
    specs: ['مناسب AirPods Pro و سری ۳/۴', 'دارای حلقه آویز فلزی', 'جلوگیری از ضربه و خط و خش کیس'],
    description: 'کاور سیلیکونی ضخیم و خوش‌دوخت برند TCO با درپوش گرد و غبار پورت شارژ.',
    visualKind: 'airpods-case',
  },
  {
    id: 'samsung-45w-pd-adapter',
    title: 'آداپتور فست شارژ ۴۵ وات سامسونگ (Samsung 45W PD Adapter)',
    englishTitle: 'Samsung 45W PD Super Fast Charger Adapter',
    categoryId: 'chargers-cables',
    subcategory: 'آداپتور دیواری و فندکی',
    brand: 'Samsung',
    brandFilterKey: 'Samsung',
    price: 1750000,
    originalPrice: 1950000,
    discountPercent: 10,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی - به همراه کابل ۵ آمپر', 'سفید - تک آداپتور Type-C'],
    specs: ['فناوری Super Fast Charging 2.0', 'خروجی ۴۵ وات استاندارد PD', 'محافظت هوشمند در برابر نوسان برق'],
    description: 'آداپتور اصلی ۴۵ وات سامسونگ مناسب شارژ فوق‌سریع گوشی‌های پرچمدار و میان‌رده با ثبات ولتاژ بالا.',
    visualKind: 'fast-adapter',
    imageUrl: BUNDLED_IMAGES.prodSamsung45wCharger,
    featured: true,
  },
  {
    id: 'wall-charger-kingstar-oxygen-apple',
    title: 'شارژر دیواری اورجینال برند Kingstar، Oxygen و Apple 20W',
    englishTitle: 'Apple 20W USB-C Kingstar Oxygen Wall Charger',
    categoryId: 'chargers-cables',
    subcategory: 'آداپتور دیواری و فندکی',
    brand: 'Kingstar',
    brandFilterKey: 'Kingstar',
    price: 920000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['Kingstar فست ۲۰ وات', 'Oxygen دوپورت PD + USB', 'Apple 20W USB-C اورجینال'],
    specs: ['شارژ ایمن بدون داغ شدن بیش از حد', 'سازگار با آیفون و اندروید', 'طراحی جمع‌وجور دوشاخه استاندارد'],
    description: 'آداپتورهای دیواری مطمئن از برندهای معتبر کینگ‌استار، اکسیژن و اپل برای شارژ روزانه ایمن.',
    visualKind: 'wall-charger',
  },
  {
    id: 'energizer-powerbank-20000',
    title: 'پاوربانک فست شارژ Energizer ظرفیت ۲۰۰۰۰ میلی‌آمپر ساعت',
    englishTitle: 'Energizer 20000mAh Fast Charge Power Bank',
    categoryId: 'chargers-cables',
    subcategory: 'پاوربانک',
    brand: 'Energizer',
    brandFilterKey: 'Energizer',
    price: 2450000,
    originalPrice: 2700000,
    discountPercent: 9,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی مات - ۲۰۰۰۰ میلی‌آمپر', 'سفید - ۱۰۰۰۰ میلی‌آمپر اسلیم'],
    specs: ['دو خروجی USB و یک درگاه Type-C PD', 'نمایشگر دیجیتال درصد شارژ', 'سیستم محافظت PowerSafe'],
    description: 'پاوربانک قدرتمند انرجایزر با ظرفیت واقعی جهت شارژ همزمان چند دستگاه در سفر و محل کار.',
    visualKind: 'powerbank',
  },
  {
    id: 'wireless-stand-3in1',
    title: 'استند شارژ بی‌سیم ۳ کاره (گوشی، ساعت هوشمند و ایرپاد)',
    englishTitle: 'Mcdodo 3in1 Magnetic Wireless Charging Stand',
    categoryId: 'chargers-cables',
    subcategory: 'استند شارژ ۳ کاره',
    brand: 'Mcdodo',
    brandFilterKey: 'Mcdodo',
    price: 2350000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی مگنتی تاشو', 'سفید رومیزی'],
    specs: ['توان شارژ ۱۵ وات مگ‌سیف', 'شارژ همزمان ۳ دستگاه بدون شلوغی سیم', 'طراحی مدرن برای میز کار'],
    description: 'پایه شارژ بی‌سیم ۳ کاره مگنتی برای نظم‌بخشی به میز کار و شارژ سریع آیفون، اپل واچ و ایرپاد.',
    visualKind: 'charging-stand',
    featured: true,
  },
  {
    id: 'yesido-mcdodo-aux-otg',
    title: 'کابل صدا AUX و تبدیل OTG برند Yesido، Mcdodo و Kitu',
    englishTitle: 'Yesido Mcdodo AUX Cable USB-C OTG Adapter',
    categoryId: 'chargers-cables',
    subcategory: 'تبدیل AUX و OTG',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 360000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['کابل AUX کنفی Yesido', 'تبدیل OTG تایپ‌سی Mcdodo', 'تبدیل لایتنینگ به AUX برند Kitu'],
    specs: ['سوکت‌های روکش طلا ضد نویز', 'روکش کابل بافته‌شده مقاوم', 'انتقال صدای شفاف بدون خش‌خش'],
    description: 'مجموعه کامل کابل‌های AUX و تبدیل‌های OTG برای اتصال فلش، میکروفون و سیستم صوتی خودرو.',
    visualKind: 'cable-otg',
  },
  {
    id: 'smartwatch-and-straps',
    title: 'ساعت هوشمند (Smart Watch) به همراه بند فلزی و سیلیکونی اضافی',
    englishTitle: 'Yesido AMOLED Smart Watch Metal Silicone Strap',
    categoryId: 'smartwatch-straps',
    subcategory: 'ساعت هوشمند',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 3150000,
    originalPrice: 3500000,
    discountPercent: 10,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['بدنه تیتانیومی + بند فلزی و سیلیکونی', 'بدنه مشکی + بند اوشن نارنجی'],
    specs: ['صفحه‌نمایش AMOLED همیشه روشن', 'پشتیبانی کامل از اعلان فارسی و مکالمه', 'همراه با ۲ بند فلزی و سیلیکونی در جعبه'],
    description: 'ساعت هوشمند شیک با قابلیت مکالمه بلوتوثی، پایش ضربان قلب و قابلیت تعویض آسان بند فلزی و ورزشی.',
    visualKind: 'smartwatch',
    imageUrl: BUNDLED_IMAGES.contentCreator,
  },
  {
    id: 'ring-light-tripod-arm',
    title: 'رینگ‌لایت دایره‌ای و هلالی همراه با سه‌پایه و پایه بازویی رومیزی',
    englishTitle: 'Yesido LED Ring Light Tripod Desk Boom Arm',
    categoryId: 'content-holders',
    subcategory: 'رینگ‌لایت دایره‌ای و هلالی',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 2790000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['رینگ‌لایت دایره‌ای ۳۶ سانتی + سه‌پایه ۲ متری', 'رینگ‌لایت هلالی + پایه بازویی رومیزی'],
    specs: ['سه طیف نوری آفتابی، مهتابی و ترکیبی', 'کنترل شدت نور ۱۰ مرحله‌ای', 'نگهدارنده چرخشی موبایل'],
    description: 'نورپردازی استاندارد برای تولید محتوا، ولاگ، عکاسی محصول و سالن‌های زیبایی با پایه محکم.',
    visualKind: 'ring-light',
    imageUrl: BUNDLED_IMAGES.prodRingLightTripod,
    featured: true,
  },
  {
    id: 'mobile-gimbal-car-holder',
    title: 'گیمبال لرزش‌گیر موبایل و هولدر مگنتی خودرویی Yesido',
    englishTitle: 'Yesido 3-Axis Mobile Gimbal Magnetic Car Holder',
    categoryId: 'content-holders',
    subcategory: 'گیمبال موبایل',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 4650000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['گیمبال ۳ محوره هوشمند', 'پک گیمبال + هولدر مگنتی داشبورد'],
    specs: ['تثبیت تصویر سه‌محوره در حرکت', 'ردیابی خودکار چهره و سوژه', 'پایه سه‌پایه رومیزی همراه'],
    description: 'فیلم‌برداری سینمایی و بدون لرزش با موبایل به همراه هولدر مستحکم خودرویی برای مسیرهای روزانه.',
    visualKind: 'gimbal-holder',
    imageUrl: BUNDLED_IMAGES.contentCreator,
  },
  {
    id: 'hoosh-keyboard-mouse-set',
    title: 'کیبورد Hoosh و ماوس بی‌سیم بی‌صدا مناسب کار و گیمینگ',
    englishTitle: 'Hoosh Wireless Silent Keyboard Mouse Combo',
    categoryId: 'pc-gaming',
    subcategory: 'کیبورد',
    brand: 'Hoosh',
    brandFilterKey: 'Hoosh',
    price: 1280000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['ست کیبورد و ماوس مشکی Hoosh', 'کیبورد سیمی حروف فارسی حک‌شده'],
    specs: ['حروف فارسی استاندارد و خوانا', 'کلیدهای نرم با عمر طولانی', 'ماوس اپتیکال دقیق با تنظیم DPI'],
    description: 'ست کیبورد و ماوس خوش‌ساخت برند Hoosh با تاخیر بسیار کم مناسب تایپ طولانی، دفتر کار و بازی.',
    visualKind: 'keyboard-mouse',
  },
  {
    id: 'gamepad-and-pc-fan',
    title: 'دسته بازی (گیم‌پد) دوال‌شاک و فن خنک‌کننده کامپیوتر',
    englishTitle: 'Hoosh DualShock Wireless Gamepad PC Cooling Fan',
    categoryId: 'pc-gaming',
    subcategory: 'دسته بازی',
    brand: 'Hoosh',
    brandFilterKey: 'Hoosh',
    price: 1450000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['دسته بازی بی‌سیم مشکی', 'دسته سیمی + فن خنک‌کننده کیس'],
    specs: ['شوک دوگانه با بازخورد لرزشی', 'اتصال به کامپیوتر، لپ‌تاپ و موبایل', 'فن کیس با گردش هوای بالا و صدای کم'],
    description: 'ترکیب عالی برای گیمرها؛ دسته بازی خوش‌دست به همراه فن خنک‌کننده استاندارد برای سیستم‌های خانگی.',
    visualKind: 'gamepad-fan',
  },
  {
    id: 'bunny-mini-fan',
    title: 'پنکه کوچک دستی طرح خرگوشی و رومیزی شارژی',
    englishTitle: 'Yesido Bunny Mini Portable Handheld Desk Fan',
    categoryId: 'cooling-gadgets',
    subcategory: 'مینی‌پنکه دستی و رومیزی',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 490000,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['سفید طرح خرگوشی', 'صورتی پاستلی', 'آبی آسمانی'],
    specs: ['تنظیم سرعت باد در ۳ حالت', 'پایه رومیزی نگه‌دارنده گوشی', 'شارژ با کابل USB'],
    description: 'مینی‌پنکه سبک و بامزه طرح خرگوشی، قابل حمل در کیف و بسیار کاربردی در روزهای گرم.',
    visualKind: 'bunny-fan',
  },
  {
    id: 'cordless-mini-vacuum',
    title: 'جاروبرقی دستی شارژی (Cordless Vacuum) پرقدرت خودرو و کیبورد',
    englishTitle: 'Yesido Cordless Car Keyboard Mini Vacuum',
    categoryId: 'cooling-gadgets',
    subcategory: 'جاروبرقی دستی شارژی',
    brand: 'Yesido',
    brandFilterKey: 'Yesido',
    price: 1590000,
    originalPrice: 1850000,
    discountPercent: 14,
    condition: 'new',
    conditionLabel: 'نو و آکبند',
    variants: ['مشکی متالیک - ۵۰۰۰ پاسکال', 'نقره‌ای - همراه با سری دمنده'],
    specs: ['مکش قوی برای داخل خودرو و میز کار', 'فیلتر HEPA قابل شست‌وشو', 'دارای سری باریک و برس گردگیری'],
    description: 'جاروبرقی شارژی جمع‌وجور با قابلیت مکش و دمندگی برای تمیز کردن خودرو، کیبورد و گوشه‌های منزل.',
    visualKind: 'cordless-vacuum',
  },
  // بخش کالاهای کارکرده و در حد نو (تست‌شده با ضمانت)
  {
    id: 'used-iphone-xs',
    title: 'گوشی موبایل آیفون XS کارکرده (سلامت باتری بالا - تست‌شده)',
    englishTitle: 'Apple iPhone XS Refurbished Grade A+',
    categoryId: 'phones-tablets',
    subcategory: 'گوشی هوشمند',
    brand: 'Apple',
    brandFilterKey: 'Apple',
    price: 17800000,
    originalPrice: 19500000,
    discountPercent: 9,
    condition: 'used',
    conditionLabel: 'کارکرده · در حد نو',
    conditionNote: 'بررسی و تست فنی در فروشگاه پیش از تحویل',
    usedReport: {
      batteryHealth: 'قابل استعلام هنگام خرید',
      cosmeticGrade: 'بررسی حضوری یا ارسال تصویر در واتساپ',
      registryStatus: 'رجیستر قانونی و انتقال مالکیت',
      origin: 'قابل استعلام از فروشگاه',
      testHours: 'تست فنی انجام‌شده پیش از تحویل',
    },
    variants: ['خاکستری فضایی - ۶۴ گیگابایت', 'طلایی - ۲۵۶ گیگابایت'],
    specs: ['نمایشگر OLED 5.8 اینچ', 'رجیسترشده با انتقال مالکیت آنی', 'به همراه کارتن و کابل تست‌شده'],
    techSpecs: {
      'نمایشگر': '۵.۸ اینچ Super Retina OLED · HDR10',
      'پردازنده و تراشه': 'Apple A12 Bionic (۷ نانومتری)',
      'حافظه و رم': '۶۴ / ۲۵۶ گیگابایت · ۴ گیگابایت رم',
      'دوربین': 'دوگانه ۱۲ مگاپیکسل واید و تله‌فوتو',
      'باتری و شارژ': 'تست‌شده سلامت ۸۹٪ · شارژ سریع و بی‌سیم',
      'شبکه و ارتباطات': '4G LTE · Face ID سالم · انتقال مالکیت',
    },
    description: 'آیفون XS کاملاً سالم و تمیز که توسط کارشناسان فنی موبایل سارانی (پاناتل) از نظر سخت‌افزار، دوربین، فیس‌آیدی و باتری به‌صورت کامل تست شده است.',
    visualKind: 'iphone',
    imageUrl: BUNDLED_IMAGES.usedCertified,
  },
  {
    id: 'used-tablet-certified',
    title: 'تبلت کارکرده تست‌شده (آیپد / گلکسی تب در حد نو)',
    englishTitle: 'Apple iPad Certified Pre-Owned Tablet',
    categoryId: 'phones-tablets',
    subcategory: 'تبلت و آیپد',
    brand: 'Apple',
    brandFilterKey: 'Apple',
    price: 14200000,
    originalPrice: 15900000,
    discountPercent: 11,
    condition: 'used',
    conditionLabel: 'کارکرده · در حد نو',
    conditionNote: 'صفحه‌نمایش بدون پیکسل سوخته، بدنه تمیز، تست کامل باتری و شارژدهی',
    usedReport: {
      batteryHealth: 'قابل استعلام هنگام خرید',
      cosmeticGrade: 'بررسی حضوری یا ارسال تصویر در واتساپ',
      registryStatus: 'نسخه Wi-Fi',
      origin: 'قابل استعلام از فروشگاه',
      testHours: 'تست تاچ و نمایشگر انجام‌شده در فروشگاه',
    },
    variants: ['آیپد ۶۴ گیگ خاکستری', 'گلکسی تب ۶۴ گیگ نقره‌ای'],
    specs: ['بررسی سلامت تاچ و نمایشگر', 'مناسب کلاس آنلاین، مطالعه و طراحی', 'قابل تست حضوری در فروشگاه'],
    techSpecs: {
      'نمایشگر': '۱۰.۲ / ۱۰.۴ اینچ IPS',
      'پردازنده و تراشه': 'Apple A13 / Snapdragon میان‌رده',
      'حافظه و رم': '۶۴ گیگابایت · ۳ / ۴ گیگابایت رم',
      'دوربین': 'عقب ۸ مگاپیکسل + سلفی جهت کلاس آنلاین',
      'باتری و شارژ': 'بررسی‌شده در فروشگاه',
      'شبکه و ارتباطات': 'Wi-Fi · بلوتوث',
    },
    description: 'تبلت کم‌کارکرد در وضعیت ظاهری و فنی عالی؛ جایگزینی به‌صرفه با قیمت مناسب‌تر نسبت به مدل آکبند.',
    visualKind: 'tablet',
    imageUrl: BUNDLED_IMAGES.usedCertified,
  },
  {
    id: 'used-showroom-speaker',
    title: 'اسپیکر پرتابل نمایشگاهی (در حد نو - تست‌شده)',
    englishTitle: 'JBL Portable Bluetooth Speaker Showroom',
    categoryId: 'speakers-audio',
    subcategory: 'اسپیکر پرتابل',
    brand: 'JBL',
    brandFilterKey: 'JBL',
    price: 3850000,
    originalPrice: 4600000,
    discountPercent: 16,
    condition: 'used',
    conditionLabel: 'نمایشگاهی · تست‌شده',
    conditionNote: 'بررسی سلامت صدا و باتری پیش از تحویل',
    usedReport: {
      batteryHealth: 'قابل استعلام هنگام خرید',
      cosmeticGrade: 'بررسی حضوری در فروشگاه',
      registryStatus: 'قابل بررسی هنگام تحویل',
      origin: 'کالای نمایشگاهی فروشگاه',
      testHours: 'تست صدا در فروشگاه انجام شده',
    },
    variants: ['خاکستری نقره‌ای', 'مشکی مات'],
    specs: ['صدای استریو شفاف', 'باتری بررسی‌شده', 'امکان تست حضوری صدا'],
    techSpecs: {
      'نوع اسپیکر': 'اسپیکر پرتابل نمایشگاهی',
      'توان و درایور': 'درایور استریو JBL',
      'اتصالات و ورودی‌ها': 'بلوتوث ۵.۱ · USB-C',
      'باتری و تغذیه': 'قابل استعلام هنگام خرید',
      'امکانات ویژه': 'مقاوم در برابر پاشش آب',
    },
    description: 'اسپیکر پرتابل نمایشگاهی تست‌شده در فروشگاه؛ برای بررسی وضعیت و موجودی پیام دهید.',
    visualKind: 'cylindrical-speaker',
    imageUrl: BUNDLED_IMAGES.usedCertified,
  },
];

export function getProductRating(product: Product): { rating: number; count: number } {
  if (product.rating && product.reviewCount) {
    return { rating: product.rating, count: product.reviewCount };
  }
  return { rating: 0, count: 0 };
}

export function getProductSalesScore(product: Product): number {
  if (product.salesScore !== undefined) return product.salesScore;
  const idx = PRODUCTS.findIndex((p) => p.id === product.id);
  const featuredBonus = product.featured ? 40 : 0;
  const discountBonus = product.discountPercent ? product.discountPercent * 2 : 0;
  return featuredBonus + discountBonus + Math.max(0, 40 - idx);
}

export function getComplementaryAccessories(product: Product): Product[] {
  const byId = (id: string) => PRODUCTS.find((p) => p.id === id && p.inStock !== false);

  let targetIds: string[] = [];

  if (product.categoryId === 'phones-tablets') {
    if (product.brandFilterKey === 'Apple') {
      targetIds = [
        'iphone-magsafe-case',
        'iphone-lens-protector',
        'wall-charger-kingstar-oxygen-apple',
        'wireless-stand-3in1',
      ];
    } else if (product.brandFilterKey === 'Samsung') {
      targetIds = [
        'samsung-silicone-cover',
        'samsung-xiaomi-lens-glass',
        'samsung-45w-pd-adapter',
      ];
    } else {
      targetIds = [
        'xiaomi-silicone-shield-case',
        'samsung-xiaomi-lens-glass',
        'energizer-powerbank-20000',
      ];
    }
  } else if (product.categoryId === 'speakers-audio') {
    targetIds = [
      'yesido-mcdodo-aux-otg',
      'energizer-powerbank-20000',
      'tws-mcdodo-o2',
    ];
  } else if (product.categoryId === 'headphones-handsfree') {
    targetIds = [
      'tco-airpods-case',
      'wireless-stand-3in1',
      'wall-charger-kingstar-oxygen-apple',
    ];
  } else if (product.categoryId === 'cases-protectors') {
    targetIds = [
      product.compatiblePhoneBrand === 'iphone'
        ? 'iphone-lens-protector'
        : 'samsung-xiaomi-lens-glass',
      'wall-charger-kingstar-oxygen-apple',
      'yesido-mcdodo-aux-otg',
    ];
  } else {
    targetIds = [
      'energizer-powerbank-20000',
      'yesido-mcdodo-aux-otg',
      'tco-airpods-case',
    ];
  }

  return targetIds
    .map(byId)
    .filter((item): item is Product => item !== undefined)
    .filter((item) => item.id !== product.id)
    .slice(0, 3);
}

export function getCartComplementaryAccessories(cartProductIds: string[]): Product[] {
  const inCart = new Set(cartProductIds);
  const suggestions = new Map<string, Product>();

  for (const pid of cartProductIds) {
    const prod = PRODUCTS.find((p) => p.id === pid);
    if (!prod) continue;
    for (const acc of getComplementaryAccessories(prod)) {
      if (!inCart.has(acc.id) && !suggestions.has(acc.id)) {
        suggestions.set(acc.id, acc);
      }
    }
  }

  if (suggestions.size < 2) {
    const fallbackIds = ['yesido-mcdodo-aux-otg', 'energizer-powerbank-20000', 'iphone-lens-protector'];
    for (const fid of fallbackIds) {
      const f = PRODUCTS.find((p) => p.id === fid && p.inStock !== false);
      if (f && !inCart.has(f.id) && !suggestions.has(f.id)) {
        suggestions.set(f.id, f);
      }
    }
  }

  return Array.from(suggestions.values()).slice(0, 2);
}

export function getProductReviews(_product: Product): ProductReview[] {
  return [];
}

export function getProductQAs(_product: Product): ProductQA[] {
  return [];
}

