import {
  CATEGORIES,
  CategoryId,
  PRODUCTS,
  Product,
  getProductSalesScore,
} from '../data/storeData';
import { SavedOrderRecord } from '../components/OrderTrackingModal';
import { getDefaultCostPrice } from './productOverrides';

export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly';

export interface SalesChartPoint {
  label: string;
  fullLabel: string;
  revenueMillion: number;
  revenueToman: number;
  profitMillion: number;
  profitToman: number;
  unitsSold: number;
  ordersCount: number;
}

export interface CategorySalesPoint {
  categoryId: CategoryId;
  name: string;
  revenueMillion: number;
  revenueToman: number;
  unitsSold: number;
}

export interface TopSellingProductRow {
  product: Product;
  shortName: string;
  unitsSold: number;
  revenueToman: number;
  revenueMillion: number;
  profitToman: number;
  profitMillion: number;
  sharePercent: number;
}

export interface StoreSalesAnalytics {
  series: SalesChartPoint[];
  categoryBreakdown: CategorySalesPoint[];
  topProducts: TopSellingProductRow[];
  totalRevenueToman: number;
  totalProfitToman: number;
  totalUnits: number;
  totalOrders: number;
  avgRevenueToman: number;
  avgRevenueMillion: number;
  avgUnits: number;
  peakLabel: string;
  peakRevenueToman: number;
  growthPercent: number;
  bestCategoryName: string;
}

const DAILY_FACTORS: {
  unitsFactor: number;
  revenueFactor: number;
  ordersFactor: number;
}[] = [
  { unitsFactor: 0.78, revenueFactor: 0.76, ordersFactor: 0.8 },
  { unitsFactor: 0.92, revenueFactor: 0.95, ordersFactor: 0.9 },
  { unitsFactor: 0.85, revenueFactor: 0.83, ordersFactor: 0.86 },
  { unitsFactor: 1.04, revenueFactor: 1.08, ordersFactor: 1.02 },
  { unitsFactor: 1.18, revenueFactor: 1.24, ordersFactor: 1.15 },
  { unitsFactor: 1.36, revenueFactor: 1.42, ordersFactor: 1.32 },
  { unitsFactor: 1.12, revenueFactor: 1.16, ordersFactor: 1.1 },
  { unitsFactor: 0.94, revenueFactor: 0.96, ordersFactor: 0.92 },
  { unitsFactor: 1.08, revenueFactor: 1.12, ordersFactor: 1.05 },
  { unitsFactor: 1.22, revenueFactor: 1.28, ordersFactor: 1.2 },
  { unitsFactor: 1.15, revenueFactor: 1.19, ordersFactor: 1.14 },
  { unitsFactor: 1.34, revenueFactor: 1.4, ordersFactor: 1.3 },
  { unitsFactor: 1.52, revenueFactor: 1.58, ordersFactor: 1.46 },
  { unitsFactor: 1.29, revenueFactor: 1.35, ordersFactor: 1.26 },
];

const WEEKLY_TEMPLATE: {
  label: string;
  unitsFactor: number;
  revenueFactor: number;
  ordersFactor: number;
}[] = [
  { label: 'شنبه', unitsFactor: 1.05, revenueFactor: 1.08, ordersFactor: 1.04 },
  { label: 'یکشنبه', unitsFactor: 0.92, revenueFactor: 0.94, ordersFactor: 0.9 },
  { label: 'دوشنبه', unitsFactor: 1.14, revenueFactor: 1.18, ordersFactor: 1.12 },
  { label: 'سه‌شنبه', unitsFactor: 1.02, revenueFactor: 0.99, ordersFactor: 1.0 },
  { label: 'چهارشنبه', unitsFactor: 1.28, revenueFactor: 1.32, ordersFactor: 1.24 },
  { label: 'پنج‌شنبه', unitsFactor: 1.46, revenueFactor: 1.52, ordersFactor: 1.42 },
  { label: 'جمعه', unitsFactor: 1.18, revenueFactor: 1.22, ordersFactor: 1.15 },
];

const MONTHLY_TEMPLATE: {
  label: string;
  unitsFactor: number;
  revenueFactor: number;
  ordersFactor: number;
}[] = [
  { label: 'فروردین', unitsFactor: 0.84, revenueFactor: 0.82, ordersFactor: 0.85 },
  { label: 'اردیبهشت', unitsFactor: 0.94, revenueFactor: 0.95, ordersFactor: 0.92 },
  { label: 'خرداد', unitsFactor: 1.04, revenueFactor: 1.06, ordersFactor: 1.03 },
  { label: 'تیر', unitsFactor: 1.12, revenueFactor: 1.15, ordersFactor: 1.1 },
  { label: 'مرداد', unitsFactor: 1.08, revenueFactor: 1.1, ordersFactor: 1.06 },
  { label: 'شهریور', unitsFactor: 1.24, revenueFactor: 1.28, ordersFactor: 1.22 },
  { label: 'مهر', unitsFactor: 1.16, revenueFactor: 1.18, ordersFactor: 1.15 },
  { label: 'آبان', unitsFactor: 1.22, revenueFactor: 1.25, ordersFactor: 1.2 },
  { label: 'آذر', unitsFactor: 1.35, revenueFactor: 1.38, ordersFactor: 1.32 },
  { label: 'دی', unitsFactor: 1.29, revenueFactor: 1.34, ordersFactor: 1.26 },
  { label: 'بهمن', unitsFactor: 1.42, revenueFactor: 1.48, ordersFactor: 1.38 },
  { label: 'اسفند', unitsFactor: 1.62, revenueFactor: 1.68, ordersFactor: 1.56 },
];

const CATEGORY_WEEKLY_BASE: Record<CategoryId, { units: number; revenueToman: number }> = {
  'phones-tablets': { units: 11, revenueToman: 245000000 },
  'speakers-audio': { units: 18, revenueToman: 98000000 },
  'headphones-handsfree': { units: 26, revenueToman: 48500000 },
  'cases-protectors': { units: 64, revenueToman: 29400000 },
  'chargers-cables': { units: 42, revenueToman: 41200000 },
  'smartwatch-straps': { units: 16, revenueToman: 26800000 },
  'content-holders': { units: 14, revenueToman: 18500000 },
  'pc-gaming': { units: 12, revenueToman: 22400000 },
  'cooling-gadgets': { units: 19, revenueToman: 17600000 },
};

const CATEGORY_MARGIN_RATIO: Record<CategoryId, number> = {
  'phones-tablets': 0.11,
  'speakers-audio': 0.22,
  'headphones-handsfree': 0.26,
  'cases-protectors': 0.42,
  'chargers-cables': 0.34,
  'smartwatch-straps': 0.28,
  'content-holders': 0.32,
  'pc-gaming': 0.27,
  'cooling-gadgets': 0.33,
};

function buildDailyTemplate() {
  const shortFormatter = new Intl.DateTimeFormat('fa-IR', {
    day: 'numeric',
    month: 'short',
  });
  const fullFormatter = new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const now = new Date();
  return DAILY_FACTORS.map((factors, idx) => {
    const daysAgo = DAILY_FACTORS.length - 1 - idx;
    const date = new Date(now);
    date.setDate(now.getDate() - daysAgo);
    return {
      label: shortFormatter.format(date),
      fullLabel:
        daysAgo === 0
          ? `امروز · ${fullFormatter.format(date)}`
          : fullFormatter.format(date),
      ...factors,
    };
  });
}

function truncateProductTitle(title: string, maxLen = 22): string {
  const clean = title.trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen).trimEnd();
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 10 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

function computeLiveOrderAggregates(
  orders: SavedOrderRecord[],
  categoryFilter: CategoryId | 'all'
) {
  let liveRevenue = 0;
  let liveProfit = 0;
  let liveUnits = 0;
  let liveOrdersCount = 0;
  const liveUnitsByProduct = new Map<string, number>();
  const liveByCategory = new Map<CategoryId, { units: number; revenue: number }>();

  for (const order of orders) {
    let orderMatched = false;
    for (const item of order.items) {
      const catId = item.product.categoryId;
      const itemRev = item.product.price * item.quantity;
      const unitCost = getDefaultCostPrice(item.product);
      const itemProfit = Math.max(0, (item.product.price - unitCost) * item.quantity);

      const prevCat = liveByCategory.get(catId) ?? { units: 0, revenue: 0 };
      liveByCategory.set(catId, {
        units: prevCat.units + item.quantity,
        revenue: prevCat.revenue + itemRev,
      });

      liveUnitsByProduct.set(
        item.product.id,
        (liveUnitsByProduct.get(item.product.id) ?? 0) + item.quantity
      );

      if (categoryFilter === 'all' || catId === categoryFilter) {
        liveRevenue += itemRev;
        liveProfit += itemProfit;
        liveUnits += item.quantity;
        orderMatched = true;
      }
    }
    if (orderMatched) {
      liveOrdersCount += 1;
    }
  }

  return {
    liveRevenue,
    liveProfit,
    liveUnits,
    liveOrdersCount,
    liveUnitsByProduct,
    liveByCategory,
  };
}

export function buildStoreSalesAnalytics(
  period: AnalyticsPeriod,
  categoryFilter: CategoryId | 'all',
  savedOrders: SavedOrderRecord[],
  products: Product[] = PRODUCTS
): StoreSalesAnalytics {
  const template =
    period === 'daily'
      ? buildDailyTemplate()
      : period === 'weekly'
        ? WEEKLY_TEMPLATE.map((item) => ({ ...item, fullLabel: item.label }))
        : MONTHLY_TEMPLATE.map((item) => ({ ...item, fullLabel: `ماه ${item.label}` }));

  const {
    liveRevenue,
    liveProfit,
    liveUnits,
    liveOrdersCount,
    liveUnitsByProduct,
    liveByCategory,
  } = computeLiveOrderAggregates(savedOrders, categoryFilter);

  const selectedCategories =
    categoryFilter === 'all'
      ? CATEGORIES.map((c) => c.id)
      : [categoryFilter];

  const baseDailyRevenue = selectedCategories.reduce(
    (sum, cid) => sum + CATEGORY_WEEKLY_BASE[cid].revenueToman / 7,
    0
  );
  const baseDailyProfit = selectedCategories.reduce(
    (sum, cid) =>
      sum + (CATEGORY_WEEKLY_BASE[cid].revenueToman / 7) * CATEGORY_MARGIN_RATIO[cid],
    0
  );
  const baseDailyUnits = selectedCategories.reduce(
    (sum, cid) => sum + CATEGORY_WEEKLY_BASE[cid].units / 7,
    0
  );

  const scale = period === 'monthly' ? 30 / 7 : 1;

  const series: SalesChartPoint[] = template.map((slot, index) => {
    const isLatestSlot = index === template.length - 1;
    const revToman =
      Math.round(baseDailyRevenue * scale * slot.revenueFactor) +
      (isLatestSlot ? liveRevenue : 0);
    const profitToman =
      Math.round(baseDailyProfit * scale * slot.revenueFactor) +
      (isLatestSlot ? liveProfit : 0);
    const units =
      Math.max(1, Math.round(baseDailyUnits * scale * slot.unitsFactor)) +
      (isLatestSlot ? liveUnits : 0);
    const avgItemsPerOrder = categoryFilter === 'all' ? 1.85 : 1.35;
    const ordersCount =
      Math.max(
        1,
        Math.round((units / avgItemsPerOrder) * (slot.ordersFactor / slot.unitsFactor))
      ) + (isLatestSlot ? liveOrdersCount : 0);

    return {
      label: slot.label,
      fullLabel: slot.fullLabel,
      revenueToman: revToman,
      revenueMillion: Number((revToman / 1_000_000).toFixed(1)),
      profitToman,
      profitMillion: Number((profitToman / 1_000_000).toFixed(1)),
      unitsSold: units,
      ordersCount,
    };
  });

  const seriesScale = period === 'monthly' ? 30 / 7 : 1 / 7;
  const templateRevenueSum = template.reduce((s, t) => s + t.revenueFactor, 0);
  const templateUnitsSum = template.reduce((s, t) => s + t.unitsFactor, 0);

  const categoryBreakdown: CategorySalesPoint[] = CATEGORIES.map((cat) => {
    const base = CATEGORY_WEEKLY_BASE[cat.id];
    const liveCat = liveByCategory.get(cat.id) ?? { units: 0, revenue: 0 };
    const revToman =
      Math.round(base.revenueToman * seriesScale * templateRevenueSum) +
      liveCat.revenue;
    const unitsSold =
      Math.round(base.units * seriesScale * templateUnitsSum) +
      liveCat.units;

    return {
      categoryId: cat.id,
      name: cat.shortTitle,
      revenueToman: revToman,
      revenueMillion: Number((revToman / 1_000_000).toFixed(1)),
      unitsSold,
    };
  }).sort((a, b) => b.revenueToman - a.revenueToman);

  const filteredProducts =
    categoryFilter === 'all'
      ? products
      : products.filter((p) => p.categoryId === categoryFilter);

  const productPeriodMultiplier =
    period === 'daily' ? 1.85 : period === 'weekly' ? 1 : 4.6;

  const rawTopProducts = filteredProducts
    .map((product) => {
      const score = getProductSalesScore(product);
      const baseUnits = Math.max(
        2,
        Math.round((score / 18) * productPeriodMultiplier)
      );
      const extraUnits = liveUnitsByProduct.get(product.id) ?? 0;
      const unitsSold = baseUnits + extraUnits;
      const revenueToman = unitsSold * product.price;
      const unitCost = getDefaultCostPrice(product);
      const profitToman = Math.max(0, (product.price - unitCost) * unitsSold);
      return {
        product,
        shortName: truncateProductTitle(product.title, 22),
        unitsSold,
        revenueToman,
        revenueMillion: Number((revenueToman / 1_000_000).toFixed(1)),
        profitToman,
        profitMillion: Number((profitToman / 1_000_000).toFixed(1)),
      };
    })
    .sort((a, b) => b.revenueToman - a.revenueToman)
    .slice(0, 6);

  const topRevenueSum = rawTopProducts.reduce((s, r) => s + r.revenueToman, 0);
  const topProducts: TopSellingProductRow[] = rawTopProducts.map((row) => ({
    ...row,
    sharePercent:
      topRevenueSum > 0
        ? Math.max(1, Math.round((row.revenueToman / topRevenueSum) * 100))
        : 0,
  }));

  const totalRevenueToman = series.reduce((sum, p) => sum + p.revenueToman, 0);
  const totalProfitToman = series.reduce((sum, p) => sum + p.profitToman, 0);
  const totalUnits = series.reduce((sum, p) => sum + p.unitsSold, 0);
  const totalOrders = series.reduce((sum, p) => sum + p.ordersCount, 0);

  const avgRevenueToman =
    series.length > 0 ? Math.round(totalRevenueToman / series.length) : 0;
  const avgRevenueMillion = Number((avgRevenueToman / 1_000_000).toFixed(1));
  const avgUnits =
    series.length > 0 ? Math.round(totalUnits / series.length) : 0;

  const peakPoint = series.reduce<SalesChartPoint | null>(
    (best, cur) => (!best || cur.revenueToman > best.revenueToman ? cur : best),
    null
  );

  const mid = Math.floor(series.length / 2);
  const firstHalfRev = series
    .slice(0, mid)
    .reduce((sum, p) => sum + p.revenueToman, 0);
  const secondHalfRev = series
    .slice(mid)
    .reduce((sum, p) => sum + p.revenueToman, 0);
  const growthPercent =
    firstHalfRev > 0
      ? Math.round(((secondHalfRev - firstHalfRev) / firstHalfRev) * 100)
      : 0;

  const bestCategoryName = categoryBreakdown[0]?.name ?? 'موبایل و تبلت';

  return {
    series,
    categoryBreakdown,
    topProducts,
    totalRevenueToman,
    totalProfitToman,
    totalUnits,
    totalOrders,
    avgRevenueToman,
    avgRevenueMillion,
    avgUnits,
    peakLabel: peakPoint?.label ?? '-',
    peakRevenueToman: peakPoint?.revenueToman ?? 0,
    growthPercent,
    bestCategoryName,
  };
}

export type ProductComparisonPreset =
  | 'top-revenue'
  | 'top-profit'
  | 'speakers'
  | 'accessories';

export interface ComparedProductRow {
  product: Product;
  shortName: string;
  unitsSold: number;
  revenueToman: number;
  revenueMillion: number;
  costToman: number;
  costMillion: number;
  profitToman: number;
  profitMillion: number;
  marginPercent: number;
  sharePercent: number;
}

export interface ProductComparisonResult {
  rows: ComparedProductRow[];
  trendSeries: Record<string, string | number>[];
  totalRevenueToman: number;
  totalProfitToman: number;
  totalUnits: number;
  revenueLeaderId: string | null;
  marginLeaderId: string | null;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function computeAllProductStats(
  products: Product[],
  savedOrders: SavedOrderRecord[],
  period: AnalyticsPeriod
) {
  const { liveUnitsByProduct } = computeLiveOrderAggregates(savedOrders, 'all');
  const periodMult = period === 'daily' ? 1.85 : period === 'weekly' ? 1 : 4.6;

  return products.map((product) => {
    const score = getProductSalesScore(product);
    const baseUnits = Math.max(2, Math.round((score / 18) * periodMult));
    const extraUnits = liveUnitsByProduct.get(product.id) ?? 0;
    const unitsSold = baseUnits + extraUnits;
    const revenueToman = unitsSold * product.price;
    const unitCost = getDefaultCostPrice(product);
    const costToman = unitsSold * unitCost;
    const profitToman = Math.max(0, revenueToman - costToman);
    const marginPercent =
      revenueToman > 0 ? Math.round((profitToman / revenueToman) * 100) : 0;

    return {
      product,
      shortName: truncateProductTitle(product.title, 20),
      unitsSold,
      revenueToman,
      revenueMillion: Number((revenueToman / 1_000_000).toFixed(2)),
      costToman,
      costMillion: Number((costToman / 1_000_000).toFixed(2)),
      profitToman,
      profitMillion: Number((profitToman / 1_000_000).toFixed(2)),
      marginPercent,
    };
  });
}

export function getPresetProductIds(
  preset: ProductComparisonPreset,
  products: Product[],
  savedOrders: SavedOrderRecord[],
  period: AnalyticsPeriod
): string[] {
  const stats = computeAllProductStats(products, savedOrders, period);

  if (preset === 'top-profit') {
    return stats
      .sort((a, b) => b.profitToman - a.profitToman)
      .slice(0, 4)
      .map((s) => s.product.id);
  }
  if (preset === 'speakers') {
    const speakers = stats
      .filter((s) => s.product.categoryId === 'speakers-audio')
      .sort((a, b) => b.revenueToman - a.revenueToman);
    if (speakers.length >= 2) return speakers.slice(0, 4).map((s) => s.product.id);
  }
  if (preset === 'accessories') {
    const acc = stats
      .filter(
        (s) =>
          s.product.categoryId === 'cases-protectors' ||
          s.product.categoryId === 'chargers-cables' ||
          s.product.categoryId === 'headphones-handsfree'
      )
      .sort((a, b) => b.unitsSold - a.unitsSold);
    if (acc.length >= 2) return acc.slice(0, 4).map((s) => s.product.id);
  }
  return stats
    .sort((a, b) => b.revenueToman - a.revenueToman)
    .slice(0, 4)
    .map((s) => s.product.id);
}

export function buildProductComparisonData(
  selectedIds: string[],
  period: AnalyticsPeriod,
  products: Product[],
  savedOrders: SavedOrderRecord[]
): ProductComparisonResult {
  const statsMap = new Map(
    computeAllProductStats(products, savedOrders, period).map((s) => [s.product.id, s])
  );

  const selectedStats = selectedIds
    .map((id) => statsMap.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const totalRevenueToman = selectedStats.reduce((s, r) => s + r.revenueToman, 0);
  const totalProfitToman = selectedStats.reduce((s, r) => s + r.profitToman, 0);
  const totalUnits = selectedStats.reduce((s, r) => s + r.unitsSold, 0);

  const rows: ComparedProductRow[] = selectedStats.map((item) => ({
    ...item,
    sharePercent:
      totalRevenueToman > 0
        ? Math.max(1, Math.round((item.revenueToman / totalRevenueToman) * 100))
        : 0,
  }));

  const revenueLeader = rows.reduce<ComparedProductRow | null>(
    (best, cur) => (!best || cur.revenueToman > best.revenueToman ? cur : best),
    null
  );
  const marginLeader = rows.reduce<ComparedProductRow | null>(
    (best, cur) => (!best || cur.marginPercent > best.marginPercent ? cur : best),
    null
  );

  const template =
    period === 'daily'
      ? buildDailyTemplate()
      : period === 'weekly'
        ? WEEKLY_TEMPLATE.map((item) => ({ ...item, fullLabel: item.label }))
        : MONTHLY_TEMPLATE.map((item) => ({ ...item, fullLabel: `ماه ${item.label}` }));

  const templateSum = template.reduce((sum, slot) => sum + slot.revenueFactor, 0) || 1;

  const trendSeries: Record<string, string | number>[] = template.map((slot, slotIdx) => {
    const point: Record<string, string | number> = {
      label: slot.label,
      fullLabel: slot.fullLabel,
    };

    for (const row of rows) {
      const seed = hashSeed(`${row.product.id}-${slotIdx}`);
      const jitter = 0.8 + (seed % 41) / 100; // deterministic 0.80..1.20 variation
      const weight = (slot.revenueFactor * jitter) / templateSum;
      const revMillion = Number(((row.revenueToman * weight) / 1_000_000).toFixed(2));
      const unitsAtSlot = Math.max(0, Math.round(row.unitsSold * weight));

      point[`rev_${row.product.id}`] = revMillion;
      point[`units_${row.product.id}`] = unitsAtSlot;
    }

    return point;
  });

  return {
    rows,
    trendSeries,
    totalRevenueToman,
    totalProfitToman,
    totalUnits,
    revenueLeaderId: revenueLeader?.product.id ?? null,
    marginLeaderId: marginLeader?.product.id ?? null,
  };
}

