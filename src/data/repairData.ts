export type RepairBrandId = 'apple' | 'samsung' | 'xiaomi' | 'other';
export type RepairDeviceTier = 'midrange' | 'flagship';
export type RepairDeliveryMethod = 'in-store' | 'courier';
export type RepairStatusStep = 0 | 1 | 2 | 3 | 4;

export interface RepairService {
  id: string;
  title: string;
  shortDesc: string;
  iconName:
    | 'smartphone'
    | 'battery'
    | 'zap'
    | 'layers'
    | 'cpu'
    | 'volume'
    | 'shield'
    | 'settings';
  baseMinPrice: number;
  baseMaxPrice: number;
  durationLabel: string;
  warrantyLabel: string;
  express?: boolean;
}

export interface RepairTicket {
  id: string;
  trackingCode: string;
  customerName: string;
  phone: string;
  brandId: RepairBrandId;
  brandLabel: string;
  deviceModel: string;
  serviceId: string;
  serviceTitle: string;
  deliveryMethod: RepairDeliveryMethod;
  estimatedMinPrice: number;
  estimatedMaxPrice: number;
  finalPrice?: number;
  statusStep: RepairStatusStep;
  note?: string;
  createdAt: string;
}

export const REPAIR_STORAGE_KEY = 'sarani_store_repairs_v1';

export const REPAIR_BRANDS: {
  id: RepairBrandId;
  label: string;
  multiplier: number;
}[] = [
  { id: 'apple', label: 'آیفون (Apple)', multiplier: 1.45 },
  { id: 'samsung', label: 'سامسونگ (Samsung)', multiplier: 1.2 },
  { id: 'xiaomi', label: 'شیائومی / پوکو', multiplier: 0.95 },
  { id: 'other', label: 'سایر برندها', multiplier: 1.0 },
];

export const REPAIR_TIERS: {
  id: RepairDeviceTier;
  label: string;
  multiplier: number;
}[] = [
  { id: 'midrange', label: 'اقتصادی / میان‌رده', multiplier: 1.0 },
  { id: 'flagship', label: 'پرچمدار / سری پرو و اولترا', multiplier: 1.38 },
];

export const REPAIR_STATUS_STEPS: {
  step: RepairStatusStep;
  label: string;
  shortDesc: string;
}[] = [
  { step: 0, label: 'ثبت درخواست', shortDesc: 'در انتظار دریافت دستگاه' },
  { step: 1, label: 'عیب‌یابی و اعلام هزینه', shortDesc: 'بررسی فنی توسط تعمیرکار' },
  { step: 2, label: 'در حال تعمیر', shortDesc: 'تعویض قطعه و سرویس اصلی' },
  { step: 3, label: 'تست نهایی کنترل کیفیت', shortDesc: 'بررسی سنسورها و سلامت' },
  { step: 4, label: 'آماده تحویل', shortDesc: 'آماده تحویل حضوری یا ارسال' },
];

export const REPAIR_SERVICES: RepairService[] = [
  {
    id: 'screen-lcd',
    title: 'تعویض تاچ و ال‌سی‌دی',
    shortDesc: 'پنل اصلی اورجینال و OLED با حفظ رنگ و لمس دقیق',
    iconName: 'smartphone',
    baseMinPrice: 2_800_000,
    baseMaxPrice: 5_200_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
    express: true,
  },
  {
    id: 'battery-swap',
    title: 'تعویض باتری اصلی',
    shortDesc: 'باتری اورجینال با سلامت ۱۰۰٪ و کالیبراسیون شارژ',
    iconName: 'battery',
    baseMinPrice: 950_000,
    baseMaxPrice: 1_950_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
    express: true,
  },
  {
    id: 'glass-refurb',
    title: 'تعویض گلس فنی',
    shortDesc: 'بدون تعویض ال‌سی‌دی اصلی شما؛ صرفه‌جویی تا ۵۰٪ هزینه',
    iconName: 'layers',
    baseMinPrice: 1_150_000,
    baseMaxPrice: 2_400_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
  },
  {
    id: 'charge-port',
    title: 'تعمیر سوکت و آی‌سی شارژ',
    shortDesc: 'رفع مشکل شارژ نشدن، قطعی فلت یا شارژ کند',
    iconName: 'zap',
    baseMinPrice: 650_000,
    baseMaxPrice: 1_650_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
    express: true,
  },
  {
    id: 'board-water',
    title: 'تعمیر برد و آب‌خوردگی',
    shortDesc: 'عیب‌یابی میکروسکوپی، سرویس تخصصی و رفع مشکل آنتن',
    iconName: 'cpu',
    baseMinPrice: 1_500_000,
    baseMaxPrice: 3_800_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
  },
  {
    id: 'audio-cam',
    title: 'دوربین، اسپیکر و میکروفون',
    shortDesc: 'رفع خش‌خش صدا، تاری لنز یا از کار افتادن مکالمه',
    iconName: 'volume',
    baseMinPrice: 700_000,
    baseMaxPrice: 1_900_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
  },
  {
    id: 'back-glass',
    title: 'تعویض شیشه پشت و فریم',
    shortDesc: 'جایگزینی دقیق با لیزر بدون بازشدگی بی‌مورد برد اصلی',
    iconName: 'shield',
    baseMinPrice: 850_000,
    baseMaxPrice: 2_300_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
  },
  {
    id: 'software-data',
    title: 'نرم‌افزار، فلش و بازیابی',
    shortDesc: 'رفع هنگ، آپدیت رسمی، انتقال و بازیابی اطلاعات',
    iconName: 'settings',
    baseMinPrice: 350_000,
    baseMaxPrice: 950_000,
    durationLabel: 'اعلام پس از بررسی',
    warrantyLabel: 'هماهنگی با فروشگاه',
    express: true,
  },
];

export function estimateRepairCost(
  service: RepairService,
  brandId: RepairBrandId,
  tier: RepairDeviceTier
): { min: number; max: number } {
  const brandMult =
    REPAIR_BRANDS.find((b) => b.id === brandId)?.multiplier ?? 1.0;
  const tierMult =
    REPAIR_TIERS.find((t) => t.id === tier)?.multiplier ?? 1.0;

  const min = Math.round((service.baseMinPrice * brandMult * tierMult) / 50_000) * 50_000;
  const max = Math.round((service.baseMaxPrice * brandMult * tierMult) / 50_000) * 50_000;
  return { min, max };
}

const DEFAULT_SAMPLE_REPAIR_TICKETS: RepairTicket[] = [
  {
    id: 'rep-seed-1',
    trackingCode: 'REP-2041',
    customerName: 'علی رضایی',
    phone: '09123456789',
    brandId: 'apple',
    brandLabel: 'آیفون (Apple)',
    deviceModel: 'iPhone 13 Pro',
    serviceId: 'battery-swap',
    serviceTitle: 'تعویض باتری اصلی',
    deliveryMethod: 'in-store',
    estimatedMinPrice: 1_900_000,
    estimatedMaxPrice: 3_900_000,
    finalPrice: 2_650_000,
    statusStep: 2,
    note: 'باتری با سلامت ۱۰۰٪ و پک اصلی در حال نصب است.',
    createdAt: '۱۴۰۵/۰۲/۱۲ · ۱۱:۳۰',
  },
  {
    id: 'rep-seed-2',
    trackingCode: 'REP-2048',
    customerName: 'مریم کریمی',
    phone: '09351112233',
    brandId: 'samsung',
    brandLabel: 'سامسونگ (Samsung)',
    deviceModel: 'Galaxy S23 Ultra',
    serviceId: 'screen-lcd',
    serviceTitle: 'تعویض تاچ و ال‌سی‌دی',
    deliveryMethod: 'courier',
    estimatedMinPrice: 4_650_000,
    estimatedMaxPrice: 8_600_000,
    finalPrice: 6_900_000,
    statusStep: 4,
    note: 'تست لمس، اثر انگشت و روشنایی انجام شد؛ آماده تحویل است.',
    createdAt: '۱۴۰۵/۰۲/۱۱ · ۱۶:۱۵',
  },
];

export function loadRepairTickets(): RepairTicket[] {
  try {
    const raw = localStorage.getItem(REPAIR_STORAGE_KEY);
    if (!raw) return DEFAULT_SAMPLE_REPAIR_TICKETS;
    const parsed = JSON.parse(raw) as RepairTicket[];
    return Array.isArray(parsed) ? parsed : DEFAULT_SAMPLE_REPAIR_TICKETS;
  } catch {
    return DEFAULT_SAMPLE_REPAIR_TICKETS;
  }
}

export function saveRepairTickets(tickets: RepairTicket[]): void {
  try {
    localStorage.setItem(REPAIR_STORAGE_KEY, JSON.stringify(tickets));
  } catch {
    // Ignore storage quota or serialization errors
  }
}
