import { CATEGORIES, CategoryId, Product } from '../data/storeData';
import { SavedOrderRecord } from '../components/OrderTrackingModal';
import { getDefaultCostPrice, getDefaultStockCount } from './productOverrides';
import { buildStoreSalesAnalytics } from './salesAnalytics';

export const EXPENSES_STORAGE_KEY = 'sarani_store_expenses_v1';

export type AccountingPeriod = 'daily' | 'monthly';
export type ExpenseScope = 'daily' | 'monthly';

export type ExpenseCategory =
  | 'پیک و ارسال'
  | 'بسته‌بندی و ملزومات'
  | 'تبلیغات و بازاریابی'
  | 'اجاره و قبوض'
  | 'حقوق و دستمزد'
  | 'تامین موجودی'
  | 'سایر هزینه‌ها';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'پیک و ارسال',
  'بسته‌بندی و ملزومات',
  'تبلیغات و بازاریابی',
  'اجاره و قبوض',
  'حقوق و دستمزد',
  'تامین موجودی',
  'سایر هزینه‌ها',
];

export function getSuggestedExpenseScope(category: ExpenseCategory): ExpenseScope {
  if (
    category === 'اجاره و قبوض' ||
    category === 'حقوق و دستمزد' ||
    category === 'تبلیغات و بازاریابی' ||
    category === 'بسته‌بندی و ملزومات'
  ) {
    return 'monthly';
  }
  return 'daily';
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getIsoDateOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface StoreExpense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  isoDate?: string;
  scope?: ExpenseScope;
  note?: string;
}

export interface CategoryProfitRow {
  categoryId: CategoryId;
  name: string;
  revenueMillion: number;
  profitMillion: number;
  revenueToman: number;
  profitToman: number;
  marginPercent: number;
}

export interface PnlStatement {
  revenueToman: number;
  cogsToman: number;
  grossProfitToman: number;
  directExpensesToman: number;
  allocatedExpensesToman: number;
  totalExpensesToman: number;
  netProfitToman: number;
  grossMarginPercent: number;
  netMarginPercent: number;
}

export interface DailyNetProfitPoint {
  label: string;
  fullLabel: string;
  isoDate: string;
  revenueToman: number;
  grossProfitToman: number;
  expenseToman: number;
  netProfitToman: number;
  revenueMillion: number;
  grossProfitMillion: number;
  expenseMillion: number;
  netProfitMillion: number;
}

export interface ExpenseBreakdownRow {
  category: ExpenseCategory;
  amountToman: number;
  sharePercent: number;
  count: number;
}

export interface StoreAccountingSummary {
  monthlyRevenueToman: number;
  monthlyCogsToman: number;
  monthlyGrossProfitToman: number;
  totalExpensesToman: number;
  netProfitToman: number;
  grossMarginPercent: number;
  netMarginPercent: number;
  dailyPnl: PnlStatement;
  monthlyPnl: PnlStatement;
  dailyNetProfitSeries: DailyNetProfitPoint[];
  dailyScopeExpensesTotalToman: number;
  monthlyScopeExpensesTotalToman: number;
  expenseBreakdown: ExpenseBreakdownRow[];
  inventoryCostValueToman: number;
  inventoryRetailValueToman: number;
  inventoryPotentialProfitToman: number;
  totalStockUnits: number;
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
  categoryProfitRows: CategoryProfitRow[];
  liveOrdersRevenueToman: number;
  liveOrdersProfitToman: number;
}

const DEFAULT_SAMPLE_EXPENSES: StoreExpense[] = [
  {
    id: 'exp-pack-1',
    title: 'خرید کارتن، پاکت حباب‌دار و لیبل ارسال',
    category: 'بسته‌بندی و ملزومات',
    amount: 2_450_000,
    date: '۱۴۰۵/۰۲/۱۰',
    scope: 'monthly',
    note: 'مصرف ماهانه بسته‌بندی سفارش‌ها',
  },
  {
    id: 'exp-delivery-1',
    title: 'یارانه ارسال رایگان پیک و پست',
    category: 'پیک و ارسال',
    amount: 4_800_000,
    date: '۱۴۰۵/۰۲/۱۲',
    scope: 'monthly',
  },
  {
    id: 'exp-ads-1',
    title: 'تبلیغات اینستاگرام و ترب',
    category: 'تبلیغات و بازاریابی',
    amount: 6_500_000,
    date: '۱۴۰۵/۰۲/۰۵',
    scope: 'monthly',
  },
  {
    id: 'exp-courier-today',
    title: 'هزینه پیک سفارش‌های امروز',
    category: 'پیک و ارسال',
    amount: 480_000,
    date: new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date()),
    isoDate: getTodayIsoDate(),
    scope: 'daily',
    note: 'ارسال فوری داخل شهری',
  },
];

export function resolveExpenseScope(expense: StoreExpense): ExpenseScope {
  return expense.scope ?? getSuggestedExpenseScope(expense.category);
}

export function loadStoreExpenses(): StoreExpense[] {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) return DEFAULT_SAMPLE_EXPENSES;
    const parsed = JSON.parse(raw) as StoreExpense[];
    return Array.isArray(parsed) ? parsed : DEFAULT_SAMPLE_EXPENSES;
  } catch {
    return DEFAULT_SAMPLE_EXPENSES;
  }
}

export function saveStoreExpenses(expenses: StoreExpense[]): void {
  try {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Ignore storage quota or serialization errors
  }
}

export function buildAccountingSummary(
  products: Product[],
  savedOrders: SavedOrderRecord[],
  expenses: StoreExpense[]
): StoreAccountingSummary {
  const monthlyAnalytics = buildStoreSalesAnalytics('monthly', 'all', savedOrders, products);
  const dailyAnalytics = buildStoreSalesAnalytics('daily', 'all', savedOrders, products);

  const avgCostRatioByCat = new Map<CategoryId, number>();
  for (const cat of CATEGORIES) {
    const catProducts = products.filter((p) => p.categoryId === cat.id);
    if (catProducts.length === 0) {
      avgCostRatioByCat.set(cat.id, 0.76);
      continue;
    }
    const ratioSum = catProducts.reduce((sum, p) => {
      const cost = getDefaultCostPrice(p);
      return sum + Math.min(0.98, cost / Math.max(1, p.price));
    }, 0);
    avgCostRatioByCat.set(cat.id, ratioSum / catProducts.length);
  }

  let monthlyRevenueToman = 0;
  let monthlyCogsToman = 0;

  const categoryProfitRows: CategoryProfitRow[] = monthlyAnalytics.categoryBreakdown.map((row) => {
    const costRatio = avgCostRatioByCat.get(row.categoryId) ?? 0.76;
    const monthRev = Math.round(row.revenueToman / 12);
    const monthCost = Math.round(monthRev * costRatio);
    const monthProfit = Math.max(0, monthRev - monthCost);
    monthlyRevenueToman += monthRev;
    monthlyCogsToman += monthCost;

    return {
      categoryId: row.categoryId,
      name: row.name,
      revenueToman: monthRev,
      profitToman: monthProfit,
      revenueMillion: Number((monthRev / 1_000_000).toFixed(1)),
      profitMillion: Number((monthProfit / 1_000_000).toFixed(1)),
      marginPercent:
        monthRev > 0 ? Math.round((monthProfit / monthRev) * 100) : 0,
    };
  });

  const monthlyGrossProfitToman = Math.max(
    0,
    monthlyRevenueToman - monthlyCogsToman
  );

  // Separate expenses by scope & date for accurate Daily and Monthly P&L deduction
  const todayIso = getTodayIsoDate();
  let monthlyScopeExpensesTotalToman = 0;
  let dailyScopeExpensesTotalToman = 0;
  const dailyExpenseByIso = new Map<string, number>();
  const expenseCatTotals = new Map<ExpenseCategory, { amount: number; count: number }>();

  for (const exp of expenses) {
    const scope = resolveExpenseScope(exp);
    const prevCat = expenseCatTotals.get(exp.category) ?? { amount: 0, count: 0 };
    expenseCatTotals.set(exp.category, {
      amount: prevCat.amount + exp.amount,
      count: prevCat.count + 1,
    });

    if (scope === 'monthly') {
      monthlyScopeExpensesTotalToman += exp.amount;
    } else {
      dailyScopeExpensesTotalToman += exp.amount;
      const key = exp.isoDate ?? todayIso;
      dailyExpenseByIso.set(key, (dailyExpenseByIso.get(key) ?? 0) + exp.amount);
    }
  }

  const totalExpensesToman = monthlyScopeExpensesTotalToman + dailyScopeExpensesTotalToman;
  const dailyAllocatedFixedToman = Math.round(monthlyScopeExpensesTotalToman / 30);

  // Monthly P&L Statement
  const monthlyNetProfitToman = monthlyGrossProfitToman - totalExpensesToman;
  const grossMarginPercent =
    monthlyRevenueToman > 0
      ? Math.round((monthlyGrossProfitToman / monthlyRevenueToman) * 100)
      : 0;
  const monthlyNetMarginPercent =
    monthlyRevenueToman > 0
      ? Math.round((monthlyNetProfitToman / monthlyRevenueToman) * 100)
      : 0;

  const monthlyPnl: PnlStatement = {
    revenueToman: monthlyRevenueToman,
    cogsToman: monthlyCogsToman,
    grossProfitToman: monthlyGrossProfitToman,
    directExpensesToman: monthlyScopeExpensesTotalToman,
    allocatedExpensesToman: dailyScopeExpensesTotalToman,
    totalExpensesToman,
    netProfitToman: monthlyNetProfitToman,
    grossMarginPercent,
    netMarginPercent: monthlyNetMarginPercent,
  };

  // 14-day Daily Gross vs Net Profit Series
  const dailyPoints = dailyAnalytics.series;
  const dailyNetProfitSeries: DailyNetProfitPoint[] = dailyPoints.map((pt, idx) => {
    const daysAgo = dailyPoints.length - 1 - idx;
    const isoDate = getIsoDateOffset(daysAgo);
    const directDayExp = dailyExpenseByIso.get(isoDate) ?? 0;
    const totalDayExp = directDayExp + dailyAllocatedFixedToman;
    const netDayProfit = pt.profitToman - totalDayExp;

    return {
      label: pt.label,
      fullLabel: pt.fullLabel,
      isoDate,
      revenueToman: pt.revenueToman,
      grossProfitToman: pt.profitToman,
      expenseToman: totalDayExp,
      netProfitToman: netDayProfit,
      revenueMillion: Number((pt.revenueToman / 1_000_000).toFixed(1)),
      grossProfitMillion: Number((pt.profitToman / 1_000_000).toFixed(1)),
      expenseMillion: Number((totalDayExp / 1_000_000).toFixed(2)),
      netProfitMillion: Number((netDayProfit / 1_000_000).toFixed(1)),
    };
  });

  // Today's Daily P&L Statement
  const latestDay = dailyPoints[dailyPoints.length - 1];
  const todayRevenueToman = latestDay?.revenueToman ?? 0;
  const todayGrossProfitToman = latestDay?.profitToman ?? 0;
  const todayCogsToman = Math.max(0, todayRevenueToman - todayGrossProfitToman);
  const todayDirectExpenseToman = dailyExpenseByIso.get(todayIso) ?? 0;
  const todayTotalExpenseToman = todayDirectExpenseToman + dailyAllocatedFixedToman;
  const todayNetProfitToman = todayGrossProfitToman - todayTotalExpenseToman;

  const dailyPnl: PnlStatement = {
    revenueToman: todayRevenueToman,
    cogsToman: todayCogsToman,
    grossProfitToman: todayGrossProfitToman,
    directExpensesToman: todayDirectExpenseToman,
    allocatedExpensesToman: dailyAllocatedFixedToman,
    totalExpensesToman: todayTotalExpenseToman,
    netProfitToman: todayNetProfitToman,
    grossMarginPercent:
      todayRevenueToman > 0
        ? Math.round((todayGrossProfitToman / todayRevenueToman) * 100)
        : 0,
    netMarginPercent:
      todayRevenueToman > 0
        ? Math.round((todayNetProfitToman / todayRevenueToman) * 100)
        : 0,
  };

  const expenseBreakdown: ExpenseBreakdownRow[] = Array.from(expenseCatTotals.entries())
    .map(([category, info]) => ({
      category,
      amountToman: info.amount,
      count: info.count,
      sharePercent:
        totalExpensesToman > 0
          ? Math.max(1, Math.round((info.amount / totalExpensesToman) * 100))
          : 0,
    }))
    .sort((a, b) => b.amountToman - a.amountToman);

  let inventoryCostValueToman = 0;
  let inventoryRetailValueToman = 0;
  let totalStockUnits = 0;
  const lowStockProducts: Product[] = [];
  const outOfStockProducts: Product[] = [];

  for (const prod of products) {
    const available = prod.inStock !== false;
    const qty = available ? (prod.stockCount ?? getDefaultStockCount(prod)) : 0;
    const cost = getDefaultCostPrice(prod);
    totalStockUnits += qty;
    inventoryCostValueToman += qty * cost;
    inventoryRetailValueToman += qty * prod.price;

    if (!available || qty <= 0) {
      outOfStockProducts.push(prod);
    } else if (qty <= 3) {
      lowStockProducts.push(prod);
    }
  }

  let liveOrdersRevenueToman = 0;
  let liveOrdersCostToman = 0;
  const productMap = new Map(products.map((p) => [p.id, p]));
  for (const order of savedOrders) {
    for (const item of order.items) {
      const currentProd = productMap.get(item.product.id) ?? item.product;
      const itemRev = item.product.price * item.quantity;
      const itemCost = getDefaultCostPrice(currentProd) * item.quantity;
      liveOrdersRevenueToman += itemRev;
      liveOrdersCostToman += itemCost;
    }
  }

  return {
    monthlyRevenueToman,
    monthlyCogsToman,
    monthlyGrossProfitToman,
    totalExpensesToman,
    netProfitToman: monthlyNetProfitToman,
    grossMarginPercent,
    netMarginPercent: monthlyNetMarginPercent,
    dailyPnl,
    monthlyPnl,
    dailyNetProfitSeries,
    dailyScopeExpensesTotalToman,
    monthlyScopeExpensesTotalToman,
    expenseBreakdown,
    inventoryCostValueToman,
    inventoryRetailValueToman,
    inventoryPotentialProfitToman: Math.max(
      0,
      inventoryRetailValueToman - inventoryCostValueToman
    ),
    totalStockUnits,
    lowStockProducts,
    outOfStockProducts,
    categoryProfitRows,
    liveOrdersRevenueToman,
    liveOrdersProfitToman: Math.max(0, liveOrdersRevenueToman - liveOrdersCostToman),
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsvFile(filename: string, rows: (string | number)[][]): void {
  const csvContent =
    '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportProductsToCsv(products: Product[]): void {
  const rows: (string | number)[][] = [
    [
      'شناسه کالا',
      'نام فارسی محصول',
      'نام انگلیسی',
      'برند',
      'دسته‌بندی',
      'وضعیت',
      'تعداد موجودی',
      'قیمت خرید (تومان)',
      'قیمت فروش (تومان)',
      'قیمت قبل تخفیف',
      'درصد تخفیف',
      'سود هر واحد (تومان)',
    ],
  ];

  for (const p of products) {
    const cost = getDefaultCostPrice(p);
    const qty = p.inStock === false ? 0 : (p.stockCount ?? getDefaultStockCount(p));
    rows.push([
      p.id,
      p.title,
      p.englishTitle,
      p.brand,
      p.subcategory,
      p.inStock === false ? 'ناموجود' : 'موجود',
      qty,
      cost,
      p.price,
      p.originalPrice ?? '',
      p.discountPercent ?? 0,
      Math.max(0, p.price - cost),
    ]);
  }

  downloadCsvFile('sarani-store-inventory.csv', rows);
}

export function exportAccountingToCsv(
  summary: StoreAccountingSummary,
  savedOrders: SavedOrderRecord[],
  expenses: StoreExpense[]
): void {
  const rows: (string | number)[][] = [
    ['گزارش مالی، سود ناخالص و سود خالص فروشگاه موبایل سارانی (پاناتل)'],
    [],
    ['صورت سود و زیان ماه جاری', 'مبلغ (تومان)'],
    ['مجموع فروش ماهانه', summary.monthlyPnl.revenueToman],
    ['بهای تمام‌شده کالاهای فروخته‌شده', summary.monthlyPnl.cogsToman],
    ['سود ناخالص فروش ماهانه', summary.monthlyPnl.grossProfitToman],
    ['هزینه‌های ثابت ماهانه', summary.monthlyPnl.directExpensesToman],
    ['هزینه‌های روزانه ثبت‌شده', summary.monthlyPnl.allocatedExpensesToman],
    ['جمع کل هزینه‌های کسرشده', summary.monthlyPnl.totalExpensesToman],
    ['سود خالص نهایی ماهانه', summary.monthlyPnl.netProfitToman],
    [],
    ['صورت سود و زیان روز جاری (امروز)', 'مبلغ (تومان)'],
    ['فروش امروز', summary.dailyPnl.revenueToman],
    ['بهای خرید کالاهای فروش‌رفته امروز', summary.dailyPnl.cogsToman],
    ['سود ناخالص امروز', summary.dailyPnl.grossProfitToman],
    ['هزینه‌های مستقیم امروز', summary.dailyPnl.directExpensesToman],
    ['سهم روزانه هزینه‌های ماهانه (۱/۳۰)', summary.dailyPnl.allocatedExpensesToman],
    ['جمع کل هزینه‌های کسرشده امروز', summary.dailyPnl.totalExpensesToman],
    ['سود خالص امروز', summary.dailyPnl.netProfitToman],
    [],
    ['ارزش‌گذاری انبار', 'مبلغ (تومان)'],
    ['ارزش کل موجودی انبار (به قیمت خرید)', summary.inventoryCostValueToman],
    ['ارزش کل موجودی انبار (به قیمت فروش)', summary.inventoryRetailValueToman],
    [],
    ['فهرست هزینه‌های ثبت‌شده'],
    ['عنوان هزینه', 'دسته‌بندی', 'نوع هزینه', 'تاریخ', 'مبلغ (تومان)', 'توضیحات'],
    ...expenses.map((e) => [
      e.title,
      e.category,
      resolveExpenseScope(e) === 'daily' ? 'روزانه' : 'ماهانه',
      e.date,
      e.amount,
      e.note ?? '',
    ]),
    [],
    ['سفارش‌های ثبت‌شده در سیستم'],
    ['شماره فاکتور', 'تاریخ صدور', 'روش ارسال', 'روش پرداخت', 'جمع کل (تومان)'],
    ...savedOrders.map((o) => [
      o.orderNumber,
      o.issuedAt,
      o.shippingLabel,
      o.paymentLabel,
      o.totalAmount,
    ]),
  ];

  downloadCsvFile('sarani-store-accounting-report.csv', rows);
}
