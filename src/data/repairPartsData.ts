export type RepairPartCategory =
  | 'screen'
  | 'battery'
  | 'charging'
  | 'camera-audio'
  | 'body-glass'
  | 'ic-board'
  | 'consumable';

export interface RepairPart {
  id: string;
  sku: string;
  name: string;
  category: RepairPartCategory;
  compatibleModels: string;
  supplier: string;
  stockQty: number;
  minStock: number;
  unitCost: number;
  isHighDemand: boolean;
  lastRestockedAt: string;
}

export type PartStockStatus = 'out' | 'low' | 'ok';

export const REPAIR_PARTS_STORAGE_KEY = 'sarani_repair_parts_v1';

export const REPAIR_PART_CATEGORIES: {
  id: RepairPartCategory;
  label: string;
}[] = [
  { id: 'screen', label: 'ال‌سی‌دی و تاچ' },
  { id: 'battery', label: 'باتری اصلی' },
  { id: 'charging', label: 'سوکت و فلت شارژ' },
  { id: 'camera-audio', label: 'دوربین و اسپیکر' },
  { id: 'body-glass', label: 'شیشه پشت و گلس فنی' },
  { id: 'ic-board', label: 'آی‌سی و قطعات برد' },
  { id: 'consumable', label: 'مصرفی و چسب' },
];

export function getPartCategoryLabel(category: RepairPartCategory): string {
  return (
    REPAIR_PART_CATEGORIES.find((c) => c.id === category)?.label ?? 'سایر قطعات'
  );
}

export function getPartStockStatus(part: RepairPart): PartStockStatus {
  if (part.stockQty <= 0) return 'out';
  if (part.stockQty <= part.minStock) return 'low';
  return 'ok';
}

export const DEFAULT_REPAIR_PARTS: RepairPart[] = [
  {
    id: 'part-1',
    sku: 'LCD-IP13P',
    name: 'ال‌سی‌دی اصلی OLED آیفون ۱۳ پرو',
    category: 'screen',
    compatibleModels: 'iPhone 13 Pro',
    supplier: 'پخش قطعات علاءالدین',
    stockQty: 1,
    minStock: 3,
    unitCost: 8_900_000,
    isHighDemand: true,
    lastRestockedAt: '۱۴۰۵/۰۲/۱۰',
  },
  {
    id: 'part-2',
    sku: 'BAT-IP13',
    name: 'باتری اورجینال تقویت‌شده آیفون ۱۳',
    category: 'battery',
    compatibleModels: 'iPhone 13 / 13 Pro',
    supplier: 'آریا پارت موبایل',
    stockQty: 0,
    minStock: 5,
    unitCost: 1_250_000,
    isHighDemand: true,
    lastRestockedAt: '۱۴۰۵/۰۲/۰۲',
  },
  {
    id: 'part-3',
    sku: 'BAT-S23U',
    name: 'باتری اصلی سامسونگ S23 Ultra (Service Pack)',
    category: 'battery',
    compatibleModels: 'Galaxy S23 Ultra',
    supplier: 'سامسونگ پارت مرکزی',
    stockQty: 2,
    minStock: 4,
    unitCost: 1_150_000,
    isHighDemand: true,
    lastRestockedAt: '۱۴۰۵/۰۲/۰۸',
  },
  {
    id: 'part-4',
    sku: 'LCD-A54',
    name: 'ال‌سی‌دی اورجینال با فریم گلکسی A54',
    category: 'screen',
    compatibleModels: 'Galaxy A54 5G',
    supplier: 'سامسونگ پارت مرکزی',
    stockQty: 6,
    minStock: 3,
    unitCost: 2_650_000,
    isHighDemand: true,
    lastRestockedAt: '۱۴۰۵/۰۲/۱۲',
  },
  {
    id: 'part-5',
    sku: 'CHG-RN12',
    name: 'برد و سوکت شارژ Type-C ردمی نوت ۱۲',
    category: 'charging',
    compatibleModels: 'Redmi Note 12 / 12S',
    supplier: 'تامین‌کننده قطعات',
    stockQty: 2,
    minStock: 6,
    unitCost: 240_000,
    isHighDemand: true,
    lastRestockedAt: '۱۴۰۵/۰۲/۰۹',
  },
  {
    id: 'part-6',
    sku: 'IC-TIGRIS',
    name: 'آی‌سی شارژ اصلی آیفون (U2 / Hydra)',
    category: 'ic-board',
    compatibleModels: 'iPhone 11 / 12 / 13 Series',
    supplier: 'تعمیرکاران پیشرو',
    stockQty: 9,
    minStock: 4,
    unitCost: 380_000,
    isHighDemand: false,
    lastRestockedAt: '۱۴۰۵/۰۲/۰۶',
  },
  {
    id: 'part-7',
    sku: 'GLS-IP14PM',
    name: 'شیشه پشت لیزری آیفون ۱۴ پرو مکس (مشکی/طلایی)',
    category: 'body-glass',
    compatibleModels: 'iPhone 14 Pro Max',
    supplier: 'آریا پارت موبایل',
    stockQty: 0,
    minStock: 3,
    unitCost: 590_000,
    isHighDemand: false,
    lastRestockedAt: '۱۴۰۵/۰۱/۲۵',
  },
  {
    id: 'part-8',
    sku: 'AUD-IP13E',
    name: 'اسپیکر مکالمه (Earpiece) آیفون ۱۳',
    category: 'camera-audio',
    compatibleModels: 'iPhone 13 / 13 Mini',
    supplier: 'پخش قطعات علاءالدین',
    stockQty: 7,
    minStock: 3,
    unitCost: 420_000,
    isHighDemand: false,
    lastRestockedAt: '۱۴۰۵/۰۲/۰۵',
  },
  {
    id: 'part-9',
    sku: 'CON-B7000',
    name: 'چسب تخصصی فریم و درب پشت B7000 (تیوپ ۵۰ میل)',
    category: 'consumable',
    compatibleModels: 'عمومی — همه برندها',
    supplier: 'ابزار دقیق کارگاه',
    stockQty: 2,
    minStock: 5,
    unitCost: 115_000,
    isHighDemand: true,
    lastRestockedAt: '۱۴۰۵/۰۲/۱۱',
  },
  {
    id: 'part-10',
    sku: 'CON-OCA',
    name: 'ورق چسب OCA شفاف ۶.۷ اینچ (بسته ۱۰ عددی)',
    category: 'consumable',
    compatibleModels: 'تعویض گلس فنی تا ۶.۸ اینچ',
    supplier: 'ابزار دقیق کارگاه',
    stockQty: 14,
    minStock: 4,
    unitCost: 185_000,
    isHighDemand: false,
    lastRestockedAt: '۱۴۰۵/۰۲/۱۳',
  },
];

export function loadRepairParts(): RepairPart[] {
  try {
    const raw = localStorage.getItem(REPAIR_PARTS_STORAGE_KEY);
    if (!raw) return DEFAULT_REPAIR_PARTS;
    const parsed = JSON.parse(raw) as RepairPart[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_REPAIR_PARTS;
  } catch {
    return DEFAULT_REPAIR_PARTS;
  }
}

export function saveRepairParts(parts: RepairPart[]): void {
  try {
    localStorage.setItem(REPAIR_PARTS_STORAGE_KEY, JSON.stringify(parts));
  } catch {
    // Ignore storage quota or serialization errors
  }
}

export function getTodayPersianShortDate(): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return '۱۴۰۵/۰۲/۱۴';
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRepairPartsToCsv(parts: RepairPart[]): void {
  const headers = [
    'کد قطعه',
    'نام قطعه',
    'دسته‌بندی',
    'مدل‌های سازگار',
    'تامین‌کننده',
    'موجودی فعلی',
    'حداقل هشدار',
    'پرمصرف',
    'وضعیت',
    'قیمت خرید واحد (تومان)',
    'ارزش کل موجودی (تومان)',
    'آخرین شارژ',
  ];

  const rows = parts.map((p) => {
    const st = getPartStockStatus(p);
    const statusLabel =
      st === 'out' ? 'ناموجود' : st === 'low' ? 'کمبود موجودی' : 'مناسب';
    return [
      p.sku,
      p.name,
      getPartCategoryLabel(p.category),
      p.compatibleModels,
      p.supplier,
      p.stockQty,
      p.minStock,
      p.isHighDemand ? 'بله' : 'خیر',
      statusLabel,
      p.unitCost,
      p.stockQty * p.unitCost,
      p.lastRestockedAt,
    ].map(escapeCsvCell);
  });

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sarani-repair-parts-inventory.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
