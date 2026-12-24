import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Calendar,
  ClipboardList,
  Copy,
  Cpu,
  Download,
  ImagePlus,
  ListOrdered,
  Minus,
  Package,
  PackagePlus,
  Pencil,
  PieChart as PieChartIcon,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Trash2,
  TrendingUp,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { CATEGORIES, CategoryId, Product } from '../data/storeData';
import {
  REPAIR_STATUS_STEPS,
  RepairStatusStep,
  RepairTicket,
} from '../data/repairData';
import { SavedOrderRecord } from './OrderTrackingModal';
import { ProductVisual } from './ProductVisual';
import { formatToman, toPersianDigits } from '../utils/formatters';
import {
  ProductOverride,
  computePriceOverrideUpdate,
  getDefaultCostPrice,
  getDefaultStockCount,
  normalizeEnglishDigits,
} from '../utils/productOverrides';
import {
  AccountingPeriod,
  DailyNetProfitPoint,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  ExpenseScope,
  StoreExpense,
  buildAccountingSummary,
  exportAccountingToCsv,
  exportProductsToCsv,
  getSuggestedExpenseScope,
  getTodayIsoDate,
  resolveExpenseScope,
} from '../utils/storeAccounting';
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
} from '../utils/storeSettings';
import {
  DEFAULT_REPAIR_PARTS,
  RepairPart,
  getPartStockStatus,
} from '../data/repairPartsData';
import { RepairPartsPanel } from './RepairPartsPanel';
import { ProductSalesComparisonCard } from './ProductSalesComparisonCard';
import { BannerSlidesManagerPanel } from './BannerSlidesManagerPanel';
import { CustomBannerSlide } from '../utils/bannerSlides';
import {
  AnalyticsPeriod,
  CategorySalesPoint,
  SalesChartPoint,
  TopSellingProductRow,
  buildStoreSalesAnalytics,
} from '../utils/salesAnalytics';

export type ManagementTab =
  | 'analytics'
  | 'inventory'
  | 'accounting'
  | 'orders'
  | 'repairs'
  | 'parts'
  | 'banners'
  | 'settings';
type ChartKind = 'area' | 'bar' | 'cumulative';
type MetricKind = 'revenue' | 'units';
type InventoryStatusFilter =
  | 'all'
  | 'in-stock'
  | 'low-stock'
  | 'out-of-stock'
  | 'discounted'
  | 'edited';

interface StoreManagementModalProps {
  isOpen: boolean;
  isDark: boolean;
  initialTab?: ManagementTab;
  products: Product[];
  baseProducts: Product[];
  savedOrders: SavedOrderRecord[];
  expenses: StoreExpense[];
  repairTickets: RepairTicket[];
  repairParts?: RepairPart[];
  storeSettings?: StoreSettings;
  customImageCount: number;
  productOverrides: Record<string, ProductOverride>;
  onClose: () => void;
  onOpenImageManager: () => void;
  onUpdateProductOverride: (
    productId: string,
    patch: ProductOverride,
    toastMessage?: string
  ) => void;
  onBulkAdjustPrices: (productIds: string[], percentDelta: number) => void;
  onResetProductOverride: (productId: string, title: string) => void;
  onResetAllOverrides: () => void;
  onOpenQuickEditProduct: (product: Product) => void;
  onOpenAddProduct: () => void;
  onOpenDuplicateProduct: (product: Product) => void;
  onOpenEditCustomProduct: (product: Product) => void;
  onDeleteCustomProduct: (productId: string, title: string) => void;
  onAddExpense: (expense: Omit<StoreExpense, 'id'>) => void;
  onDeleteExpense: (expenseId: string) => void;
  onUpdateRepairTicket: (
    ticketId: string,
    patch: Partial<Pick<RepairTicket, 'statusStep' | 'finalPrice' | 'note'>>
  ) => void;
  onDeleteRepairTicket: (ticketId: string) => void;
  onAddRepairPart?: (part: Omit<RepairPart, 'id' | 'lastRestockedAt'>) => void;
  onUpdateRepairPart?: (partId: string, patch: Partial<Omit<RepairPart, 'id'>>) => void;
  onAdjustRepairPartStock?: (partId: string, delta: number) => void;
  onDeleteRepairPart?: (partId: string, name: string) => void;
  onPrintRepairReceipt?: (ticket: RepairTicket) => void;
  onSaveStoreSettings?: (next: StoreSettings) => void;
  bannerSlides?: CustomBannerSlide[];
  customImages?: Record<string, string>;
  onChangeBannerSlides?: (next: CustomBannerSlide[]) => void;
  onNotify?: (message: string) => void;
}

interface CustomTooltipPayloadItem {
  payload?: SalesChartPoint & CategorySalesPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  metric: MetricKind;
  mode: 'series' | 'category';
}

const CATEGORY_BAR_COLORS = [
  '#2563EB',
  '#0EA5E9',
  '#F97316',
  '#10B981',
  '#6366F1',
  '#EC4899',
  '#14B8A6',
  '#F59E0B',
  '#64748B',
];

const TOP_PRODUCT_COLORS = [
  '#2563EB',
  '#0EA5E9',
  '#10B981',
  '#F97316',
  '#6366F1',
  '#14B8A6',
];

const SalesTooltipCard: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  metric,
  mode,
}) => {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const data = payload[0].payload;
  const title = mode === 'series' ? data.fullLabel || data.label : data.name;

  return (
    <div
      dir="rtl"
      className="rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 shadow-lg text-right space-y-1.5 min-w-[195px]"
    >
      <div className="text-xs font-extrabold text-[#0F172A] dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
        {title}
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">درآمد فروش:</span>
        <span className="font-extrabold text-[#2563EB] dark:text-blue-400 tabular-nums">
          {formatToman(data.revenueToman)}
        </span>
      </div>
      {mode === 'series' && typeof data.profitToman === 'number' && (
        <div className="flex items-center justify-between gap-4 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">سود ناخالص:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatToman(data.profitToman)}
          </span>
        </div>
      )}
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">تعداد فروش:</span>
        <span
          className={`font-bold tabular-nums ${
            metric === 'units'
              ? 'text-[#F97316]'
              : 'text-[#0F172A] dark:text-slate-200'
          }`}
        >
          {toPersianDigits(data.unitsSold)} عدد
        </span>
      </div>
      {mode === 'series' && typeof data.ordersCount === 'number' && (
        <div className="flex items-center justify-between gap-4 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">تعداد سفارش:</span>
          <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
            {toPersianDigits(data.ordersCount)} سفارش
          </span>
        </div>
      )}
    </div>
  );
};

interface TopProductTooltipProps {
  active?: boolean;
  payload?: { payload?: TopSellingProductRow }[];
}

const TopProductTooltipCard: React.FC<TopProductTooltipProps> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const row = payload[0].payload;
  return (
    <div
      dir="rtl"
      className="rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 shadow-lg text-right space-y-1.5 max-w-[260px]"
    >
      <div className="border-b border-slate-100 dark:border-slate-800 pb-1">
        <div className="text-xs font-extrabold text-[#0F172A] dark:text-white leading-snug">
          {row.product.title}
        </div>
        <div className="text-[10px] text-slate-400 mt-0.5">
          {row.product.brand} · {row.product.subcategory}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">درآمد محصول:</span>
        <span className="font-extrabold text-[#2563EB] dark:text-blue-400 tabular-nums">
          {formatToman(row.revenueToman)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">سود ناخالص:</span>
        <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
          {formatToman(row.profitToman)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">تعداد فروش:</span>
        <span className="font-bold text-[#F97316] tabular-nums">
          {toPersianDigits(row.unitsSold)} عدد
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">سهم از پرفروش‌ها:</span>
        <span className="font-bold text-[#0F172A] dark:text-slate-200 tabular-nums">
          {toPersianDigits(row.sharePercent)}٪
        </span>
      </div>
    </div>
  );
};

interface DailyProfitTooltipProps {
  active?: boolean;
  payload?: { payload?: DailyNetProfitPoint }[];
}

const DailyProfitTooltipCard: React.FC<DailyProfitTooltipProps> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const pt = payload[0].payload;
  return (
    <div
      dir="rtl"
      className="rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 shadow-lg text-right space-y-1.5 min-w-[205px]"
    >
      <div className="text-xs font-extrabold text-[#0F172A] dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
        {pt.fullLabel}
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">درآمد فروش:</span>
        <span className="font-bold text-[#0F172A] dark:text-slate-200 tabular-nums">
          {formatToman(pt.revenueToman)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">سود ناخالص:</span>
        <span className="font-bold text-[#2563EB] dark:text-blue-400 tabular-nums">
          {formatToman(pt.grossProfitToman)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">هزینه‌های کسرشده:</span>
        <span className="font-bold text-[#F97316] tabular-nums">
          −{formatToman(pt.expenseToman)}
        </span>
      </div>
      <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 text-[11px]">
        <span className="font-bold text-slate-600 dark:text-slate-300">سود خالص روز:</span>
        <span
          className={`font-extrabold tabular-nums ${
            pt.netProfitToman >= 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {formatToman(pt.netProfitToman)}
        </span>
      </div>
    </div>
  );
};

export const StoreManagementModal: React.FC<StoreManagementModalProps> = ({
  isOpen,
  isDark,
  initialTab = 'analytics',
  products,
  baseProducts,
  savedOrders,
  expenses,
  repairTickets,
  repairParts = DEFAULT_REPAIR_PARTS,
  storeSettings = DEFAULT_STORE_SETTINGS,
  customImageCount,
  productOverrides,
  onClose,
  onOpenImageManager,
  onUpdateProductOverride,
  onBulkAdjustPrices,
  onResetProductOverride,
  onResetAllOverrides,
  onOpenQuickEditProduct,
  onOpenAddProduct,
  onOpenDuplicateProduct,
  onOpenEditCustomProduct,
  onDeleteCustomProduct,
  onAddExpense,
  onDeleteExpense,
  onUpdateRepairTicket,
  onDeleteRepairTicket,
  onAddRepairPart,
  onUpdateRepairPart,
  onAdjustRepairPartStock,
  onDeleteRepairPart,
  onPrintRepairReceipt,
  onSaveStoreSettings,
  bannerSlides = [],
  customImages = {},
  onChangeBannerSlides,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<ManagementTab>(initialTab);
  const [period, setPeriod] = useState<AnalyticsPeriod>('daily');
  const [chartKind, setChartKind] = useState<ChartKind>('area');
  const [metric, setMetric] = useState<MetricKind>('revenue');
  const [showProfitLine, setShowProfitLine] = useState(true);
  const [topProductsView, setTopProductsView] = useState<'chart' | 'list'>('chart');
  const [categoryChartView, setCategoryChartView] = useState<'bar' | 'donut'>('bar');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');

  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState<CategoryId | 'all'>('all');
  const [invStatus, setInvStatus] = useState<InventoryStatusFilter>('all');
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});

  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('پیک و ارسال');
  const [expScope, setExpScope] = useState<ExpenseScope>('daily');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');
  const [expListFilter, setExpListFilter] = useState<'all' | ExpenseScope>('all');
  const [accountingPeriod, setAccountingPeriod] = useState<AccountingPeriod>('monthly');
  const [accountingChartView, setAccountingChartView] = useState<'trend' | 'category'>('trend');
  const [repairFilter, setRepairFilter] = useState<'all' | 'active' | 'ready'>('all');
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setDraftPrices({});
      setSettingsDraft(storeSettings);
    }
  }, [isOpen, initialTab, storeSettings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const analytics = useMemo(
    () => buildStoreSalesAnalytics(period, categoryFilter, savedOrders, products),
    [period, categoryFilter, savedOrders, products]
  );

  const displayedSeries = useMemo(() => {
    if (chartKind !== 'cumulative') return analytics.series;
    let runRev = 0;
    let runProfit = 0;
    let runUnits = 0;
    let runOrders = 0;
    return analytics.series.map((pt) => {
      runRev += pt.revenueToman;
      runProfit += pt.profitToman;
      runUnits += pt.unitsSold;
      runOrders += pt.ordersCount;
      return {
        ...pt,
        revenueToman: runRev,
        revenueMillion: Number((runRev / 1_000_000).toFixed(1)),
        profitToman: runProfit,
        profitMillion: Number((runProfit / 1_000_000).toFixed(1)),
        unitsSold: runUnits,
        ordersCount: runOrders,
      };
    });
  }, [analytics.series, chartKind]);

  const categoryDonutTotal = useMemo(
    () =>
      analytics.categoryBreakdown.reduce(
        (sum, c) => sum + (metric === 'revenue' ? c.revenueToman : c.unitsSold),
        0
      ),
    [analytics.categoryBreakdown, metric]
  );

  const accounting = useMemo(
    () => buildAccountingSummary(products, savedOrders, expenses),
    [products, savedOrders, expenses]
  );

  const repairStats = useMemo(() => {
    const active = repairTickets.filter((t) => t.statusStep < 4).length;
    const ready = repairTickets.filter((t) => t.statusStep === 4).length;
    const finalizedRevenue = repairTickets.reduce(
      (sum, t) => sum + (t.finalPrice ?? 0),
      0
    );
    return { active, ready, finalizedRevenue };
  }, [repairTickets]);

  const highDemandPartAlertCount = useMemo(
    () =>
      repairParts.filter((part) => {
        if (!part.isHighDemand) return false;
        const st = getPartStockStatus(part);
        return st === 'out' || st === 'low';
      }).length,
    [repairParts]
  );

  const filteredRepairTickets = useMemo(() => {
    if (repairFilter === 'active') {
      return repairTickets.filter((t) => t.statusStep < 4);
    }
    if (repairFilter === 'ready') {
      return repairTickets.filter((t) => t.statusStep === 4);
    }
    return repairTickets;
  }, [repairTickets, repairFilter]);

  const baseProductMap = useMemo(
    () => new Map(baseProducts.map((p) => [p.id, p])),
    [baseProducts]
  );

  const overrideCount = Object.keys(productOverrides).length;
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.inStock === false).length,
    [products]
  );
  const lowStockCount = useMemo(
    () =>
      products.filter((p) => {
        if (p.inStock === false) return false;
        const qty = p.stockCount ?? getDefaultStockCount(p);
        return qty > 0 && qty < 4;
      }).length,
    [products]
  );

  const filteredInventoryProducts = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (invCategory !== 'all' && p.categoryId !== invCategory) return false;
      if (invStatus === 'in-stock' && p.inStock === false) return false;
      if (invStatus === 'low-stock') {
        const qty = p.inStock === false ? 0 : (p.stockCount ?? getDefaultStockCount(p));
        if (!(qty > 0 && qty < 4)) return false;
      }
      if (invStatus === 'out-of-stock' && p.inStock !== false) return false;
      if (invStatus === 'discounted' && !(p.discountPercent && p.discountPercent > 0)) {
        return false;
      }
      if (invStatus === 'edited' && !productOverrides[p.id]) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.englishTitle.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q)
      );
    });
  }, [products, invSearch, invCategory, invStatus, productOverrides]);

  if (!isOpen) return null;

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const primaryColor = metric === 'revenue' ? '#2563EB' : '#F97316';
  const dataKey = metric === 'revenue' ? 'revenueMillion' : 'unitsSold';

  const formatCompactRevenue = (toman: number) => {
    if (toman >= 1_000_000_000) {
      return `${toPersianDigits((toman / 1_000_000_000).toFixed(2))} میلیارد تومان`;
    }
    if (toman >= 1_000_000) {
      return `${toPersianDigits(Math.round(toman / 1_000_000).toLocaleString('en-US'))} میلیون تومان`;
    }
    return formatToman(toman);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/65 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-management-title"
    >
      <div
        className="relative w-full max-w-6xl max-h-[92vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2563EB]/10 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="store-management-title"
                className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-white"
              >
                بخش مدیریت فروشگاه و آمار فروش
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                گزارش فروش هفتگی و ماهانه، عملکرد دسته‌بندی‌ها و مدیریت سفارش‌ها
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAddProduct();
              }}
              className="h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <PackagePlus className="w-4 h-4" />
              <span>افزودن محصول جدید</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenImageManager();
              }}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] dark:hover:border-blue-400 text-xs font-bold text-[#0F172A] dark:text-slate-100 transition-colors flex items-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <span className="hidden sm:inline">مدیریت تصاویر</span>
              {customImageCount > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-md bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {toPersianDigits(customImageCount)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پنل مدیریت فروشگاه"
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 sm:px-6 pt-3 pb-0 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'analytics'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>نمودار و آمار فروش</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'inventory'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>مدیریت موجودی و قیمت</span>
            {overrideCount > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-md bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {toPersianDigits(overrideCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('accounting')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'accounting'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>حسابداری و سود و زیان</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'orders'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>سفارش‌های ثبت‌شده</span>
            <span className="min-w-5 h-5 px-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-bold flex items-center justify-center tabular-nums">
              {toPersianDigits(savedOrders.length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('repairs')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'repairs'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>تعمیرات موبایل</span>
            <span className="min-w-5 h-5 px-1 rounded-md bg-blue-100 dark:bg-blue-900/50 text-[#2563EB] dark:text-blue-300 text-[10px] font-bold flex items-center justify-center tabular-nums">
              {toPersianDigits(repairTickets.length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('parts')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'parts'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>انبار قطعات تعمیر</span>
            {highDemandPartAlertCount > 0 ? (
              <span className="min-w-5 h-5 px-1 rounded-md bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {toPersianDigits(highDemandPartAlertCount)}
              </span>
            ) : (
              <span className="min-w-5 h-5 px-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-bold flex items-center justify-center tabular-nums">
                {toPersianDigits(repairParts.length)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('banners')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'banners'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>اسلایدر بنر</span>
            <span className="min-w-5 h-5 px-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-bold flex items-center justify-center tabular-nums">
              {toPersianDigits(bannerSlides.filter((s) => s.enabled).length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'settings'
                ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>اطلاعات فروشگاه</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {activeTab === 'analytics' ? (
            <>
              {/* Filter & Chart Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Daily / Weekly / Monthly Toggle */}
                  <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 p-1 border border-slate-200/80 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setPeriod('daily')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                        period === 'daily'
                          ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>روزانه</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriod('weekly')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                        period === 'weekly'
                          ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      <span>هفتگی</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriod('monthly')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                        period === 'monthly'
                          ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      <span>ماهانه</span>
                    </button>
                  </div>

                  {/* Metric Toggle */}
                  <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 p-1 border border-slate-200/80 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setMetric('revenue')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        metric === 'revenue'
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 font-bold'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      درآمد (میلیون تومان)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMetric('units')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        metric === 'units'
                          ? 'bg-amber-50 dark:bg-amber-950/50 text-[#F97316] font-bold'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      تعداد کالا
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Chart Kind Toggle */}
                  <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 p-1 border border-slate-200/80 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setChartKind('area')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        chartKind === 'area'
                          ? 'bg-slate-900 dark:bg-slate-700 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      روند تحلیلی
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartKind('bar')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        chartKind === 'bar'
                          ? 'bg-slate-900 dark:bg-slate-700 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      ستونی
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartKind('cumulative')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        chartKind === 'cumulative'
                          ? 'bg-slate-900 dark:bg-slate-700 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      تجمعی
                    </button>
                  </div>

                  {/* Profit Overlay Toggle (revenue mode) */}
                  {metric === 'revenue' && (
                    <button
                      type="button"
                      onClick={() => setShowProfitLine((prev) => !prev)}
                      aria-pressed={showProfitLine}
                      className={`h-9 px-3 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1.5 ${
                        showProfitLine
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          showProfitLine ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      />
                      <span>خط سود</span>
                    </button>
                  )}

                  {/* Category Selector */}
                  <select
                    aria-label="فیلتر آمار بر اساس دسته‌بندی"
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value as CategoryId | 'all')
                    }
                    className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">همه دسته‌بندی‌ها</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.shortTitle}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {period === 'daily'
                      ? 'درآمد کل ۱۴ روز اخیر'
                      : period === 'weekly'
                        ? 'فروش کل هفته اخیر'
                        : 'فروش کل ۱۲ ماه اخیر'}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-white mt-1.5 tabular-nums">
                    {formatCompactRevenue(analytics.totalRevenueToman)}
                  </div>
                  <div className="text-[11px] font-bold mt-1 tabular-nums flex items-center gap-1">
                    <span
                      className={
                        analytics.growthPercent >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      {analytics.growthPercent >= 0 ? '+' : ''}
                      {toPersianDigits(analytics.growthPercent)}٪
                    </span>
                    <span className="text-slate-400 font-medium">نسبت به نیمه قبل</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {period === 'monthly' ? 'میانگین درآمد ماهانه' : 'میانگین درآمد روزانه'}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#2563EB] dark:text-blue-400 mt-1.5 tabular-nums">
                    {formatCompactRevenue(analytics.avgRevenueToman)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums truncate">
                    اوج فروش: <span className="font-bold text-[#F97316]">{analytics.peakLabel}</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    سود ناخالص تخمینی
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1.5 tabular-nums">
                    {formatCompactRevenue(analytics.totalProfitToman)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums truncate">
                    {toPersianDigits(analytics.totalUnits.toLocaleString('en-US'))} کالا ·{' '}
                    {toPersianDigits(analytics.totalOrders.toLocaleString('en-US'))} سفارش
                    {repairStats.finalizedRevenue > 0 && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {' '}· تعمیرات: {formatCompactRevenue(repairStats.finalizedRevenue).replace(' تومان', '')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    پرفروش‌ترین دسته‌بندی
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#F97316] mt-1.5 truncate">
                    {analytics.bestCategoryName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                    برترین کالا: {analytics.topProducts[0]?.shortName ?? '-'}
                  </div>
                </div>
              </div>

              {/* Primary Daily / Weekly / Monthly Revenue Analytical Chart */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                      {period === 'daily'
                        ? 'نمودار تحلیلی درآمد روزانه (۱۴ روز اخیر)'
                        : period === 'weekly'
                          ? 'نمودار تحلیلی فروش هفتگی (شنبه تا جمعه)'
                          : 'نمودار تحلیلی فروش ماهانه (۱۲ ماه سال)'}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {chartKind === 'cumulative'
                        ? metric === 'revenue'
                          ? 'روند تجمعی درآمد و سود ناخالص از ابتدای تا انتهای دوره انتخاب‌شده (میلیون تومان)'
                          : 'روند تجمعی تعداد کل اقلام فروخته‌شده در طول دوره'
                        : metric === 'revenue'
                          ? `مبالغ محور عمودی بر حسب میلیون تومان · خط‌چین نارنجی نشان‌دهنده میانگین دوره (${toPersianDigits(analytics.avgRevenueMillion)} میلیون)`
                          : `تعداد کل اقلام فروخته‌شده · خط‌چین نشان‌دهنده میانگین دوره (${toPersianDigits(analytics.avgUnits)} عدد)`}
                      {savedOrders.length > 0 &&
                        ` · شامل ${toPersianDigits(savedOrders.length)} سفارش ثبت‌شده اخیر`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-xs"
                        style={{ backgroundColor: primaryColor }}
                      />
                      <span>
                        {chartKind === 'cumulative'
                          ? metric === 'revenue'
                            ? 'درآمد تجمعی'
                            : 'فروش تجمعی'
                          : metric === 'revenue'
                            ? 'درآمد (میلیون تومان)'
                            : 'تعداد فروش (عدد)'}
                      </span>
                    </span>
                    {metric === 'revenue' && showProfitLine && (
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-0.5 rounded-full bg-emerald-500" />
                        <span>{chartKind === 'cumulative' ? 'سود تجمعی' : 'سود ناخالص'}</span>
                      </span>
                    )}
                    {chartKind !== 'cumulative' && (
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 border-t-2 border-dashed border-[#F97316]" />
                        <span>میانگین</span>
                      </span>
                    )}
                  </div>
                </div>

                <div dir="ltr" className="w-full h-[290px] sm:h-[320px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={displayedSeries}
                      margin={{ top: 12, right: 16, left: 4, bottom: 6 }}
                    >
                      <defs>
                        <linearGradient id="saraniSalesGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={primaryColor} stopOpacity={0.32} />
                          <stop offset="95%" stopColor={primaryColor} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                        axisLine={{ stroke: gridStroke }}
                        tickLine={false}
                        interval={period === 'daily' ? 1 : 0}
                      />
                      <YAxis
                        tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                        axisLine={false}
                        tickLine={false}
                        width={56}
                        tickFormatter={(val) => toPersianDigits(val)}
                      />
                      <Tooltip
                        content={<SalesTooltipCard metric={metric} mode="series" />}
                        cursor={
                          chartKind !== 'bar'
                            ? { stroke: primaryColor, strokeWidth: 1, strokeDasharray: '4 4' }
                            : { fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }
                        }
                      />
                      {chartKind !== 'cumulative' && (
                        <ReferenceLine
                          y={metric === 'revenue' ? analytics.avgRevenueMillion : analytics.avgUnits}
                          stroke="#F97316"
                          strokeDasharray="5 5"
                          strokeWidth={1.5}
                        />
                      )}
                      {chartKind === 'bar' ? (
                        <Bar
                          dataKey={dataKey}
                          fill={primaryColor}
                          radius={[8, 8, 0, 0]}
                          maxBarSize={period === 'daily' ? 28 : 42}
                        />
                      ) : (
                        <Area
                          type="monotone"
                          dataKey={dataKey}
                          stroke={primaryColor}
                          strokeWidth={2.75}
                          fillOpacity={1}
                          fill="url(#saraniSalesGrad)"
                          activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff', fill: primaryColor }}
                        />
                      )}
                      {metric === 'revenue' && showProfitLine && (
                        <Line
                          type="monotone"
                          dataKey="profitMillion"
                          stroke="#10B981"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#10B981', strokeWidth: 0 }}
                          activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff', fill: '#10B981' }}
                        />
                      )}
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Interactive Product Sales & Revenue Comparison Card */}
              <ProductSalesComparisonCard
                isDark={isDark}
                period={period}
                metric={metric}
                products={products}
                savedOrders={savedOrders}
                gridStroke={gridStroke}
                tickColor={tickColor}
              />

              {/* Bottom Analytics Row: Top Selling Products Chart + Category Breakdown Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Top Selling Products Recharts Chart / List */}
                <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-[#F97316] shrink-0" />
                        <span>نمودار محصولات پرفروش</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {metric === 'revenue'
                          ? 'مقایسه درآمد ۶ محصول برتر (میلیون تومان)'
                          : 'مقایسه تعداد فروش ۶ محصول برتر (عدد)'}
                      </p>
                    </div>

                    <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200/60 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setTopProductsView('chart')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 ${
                          topProductsView === 'chart'
                            ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <BarChart3 className="w-3 h-3" />
                        <span>نمودار</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTopProductsView('list')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 ${
                          topProductsView === 'list'
                            ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <ListOrdered className="w-3 h-3" />
                        <span>جزئیات</span>
                      </button>
                    </div>
                  </div>

                  {topProductsView === 'chart' ? (
                    analytics.topProducts.length > 0 ? (
                      <div dir="ltr" className="w-full h-[300px] min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={analytics.topProducts}
                            layout="vertical"
                            margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                            <XAxis
                              type="number"
                              tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                              axisLine={{ stroke: gridStroke }}
                              tickLine={false}
                              tickFormatter={(val) => toPersianDigits(val)}
                            />
                            <YAxis
                              type="category"
                              dataKey="shortName"
                              width={136}
                              tick={{ fill: tickColor, fontSize: 10.5, fontFamily: 'Vazirmatn' }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip
                              content={<TopProductTooltipCard />}
                              cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                            />
                            <Bar
                              dataKey={metric === 'revenue' ? 'revenueMillion' : 'unitsSold'}
                              radius={[0, 8, 8, 0]}
                              barSize={22}
                            >
                              {analytics.topProducts.map((entry, idx) => (
                                <Cell
                                  key={entry.product.id}
                                  fill={TOP_PRODUCT_COLORS[idx % TOP_PRODUCT_COLORS.length]}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-xs text-slate-400 min-h-[240px]">
                        محصولی در این دسته‌بندی یافت نشد
                      </div>
                    )
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
                      {analytics.topProducts.map((row, idx) => (
                        <div
                          key={row.product.id}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-extrabold text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 tabular-nums">
                              {toPersianDigits(idx + 1)}
                            </span>
                            <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700/80">
                              <ProductVisual
                                kind={row.product.visualKind}
                                imageUrl={row.product.imageUrl}
                                title={row.product.title}
                                brand={row.product.brand}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#0F172A] dark:text-slate-100 truncate">
                                {row.product.title}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate mt-0.5 tabular-nums">
                                {row.product.brand} · سهم {toPersianDigits(row.sharePercent)}٪
                              </div>
                            </div>
                          </div>

                          <div className="text-left shrink-0">
                            <div className="text-xs font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                              {formatToman(row.revenueToman)}
                            </div>
                            <div className="text-[11px] font-semibold text-[#2563EB] dark:text-blue-400 tabular-nums mt-0.5">
                              {toPersianDigits(row.unitsSold)} عدد فروش
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Category Sales BarChart / Donut Share */}
                <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
                        <span>مقایسه فروش دسته‌بندی‌های فروشگاه</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {categoryChartView === 'donut'
                          ? metric === 'revenue'
                            ? 'سهم درصدی هر دسته‌بندی از کل درآمد دوره'
                            : 'سهم درصدی هر دسته‌بندی از تعداد کالاهای فروش‌رفته'
                          : metric === 'revenue'
                            ? 'مبلغ فروش هر دسته به میلیون تومان'
                            : 'تعداد اقلام فروخته‌شده در هر دسته‌بندی'}
                      </p>
                    </div>
                    <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200/60 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setCategoryChartView('bar')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 ${
                          categoryChartView === 'bar'
                            ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <BarChart3 className="w-3 h-3" />
                        <span>میله‌ای</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategoryChartView('donut')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 ${
                          categoryChartView === 'donut'
                            ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <PieChartIcon className="w-3 h-3" />
                        <span>سهم درصدی</span>
                      </button>
                    </div>
                  </div>

                  {categoryChartView === 'bar' ? (
                    <div dir="ltr" className="w-full h-[300px] min-w-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={analytics.categoryBreakdown}
                          layout="vertical"
                          margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                          <XAxis
                            type="number"
                            tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                            axisLine={{ stroke: gridStroke }}
                            tickLine={false}
                            tickFormatter={(val) => toPersianDigits(val)}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={122}
                            tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            content={<SalesTooltipCard metric={metric} mode="category" />}
                            cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                          />
                          <Bar dataKey={dataKey} radius={[0, 7, 7, 0]} barSize={18}>
                            {analytics.categoryBreakdown.map((entry, idx) => (
                              <Cell
                                key={entry.categoryId}
                                fill={CATEGORY_BAR_COLORS[idx % CATEGORY_BAR_COLORS.length]}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center min-h-[300px]">
                      <div dir="ltr" className="sm:col-span-6 h-[220px] min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={analytics.categoryBreakdown}
                              dataKey={dataKey}
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={56}
                              outerRadius={88}
                              paddingAngle={2}
                            >
                              {analytics.categoryBreakdown.map((entry, idx) => (
                                <Cell
                                  key={entry.categoryId}
                                  fill={CATEGORY_BAR_COLORS[idx % CATEGORY_BAR_COLORS.length]}
                                  stroke="none"
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              content={<SalesTooltipCard metric={metric} mode="category" />}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="sm:col-span-6 space-y-1.5 max-h-[260px] overflow-y-auto pl-1">
                        {analytics.categoryBreakdown.map((cat, idx) => {
                          const rawVal = metric === 'revenue' ? cat.revenueToman : cat.unitsSold;
                          const pct =
                            categoryDonutTotal > 0
                              ? Math.round((rawVal / categoryDonutTotal) * 100)
                              : 0;
                          return (
                            <div
                              key={cat.categoryId}
                              className="flex items-center justify-between gap-2 text-[11px] py-1 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50"
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                                  style={{
                                    backgroundColor:
                                      CATEGORY_BAR_COLORS[idx % CATEGORY_BAR_COLORS.length],
                                  }}
                                />
                                <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                                  {cat.name}
                                </span>
                              </span>
                              <span className="font-extrabold text-[#0F172A] dark:text-white tabular-nums shrink-0">
                                {toPersianDigits(pct)}٪
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : activeTab === 'inventory' ? (
            /* Advanced Inventory & Quick Pricing Tab */
            <div className="space-y-4">
              {/* Top Filter & Bulk Pricing Bar */}
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={invSearch}
                      onChange={(e) => setInvSearch(e.target.value)}
                      placeholder="جستجوی محصول، نام انگلیسی یا برند برای ویرایش قیمت و موجودی..."
                      className="w-full h-9 pr-9 pl-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="فیلتر دسته‌بندی موجودی"
                      value={invCategory}
                      onChange={(e) =>
                        setInvCategory(e.target.value as CategoryId | 'all')
                      }
                      className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                    >
                      <option value="all">همه دسته‌ها ({toPersianDigits(products.length)})</option>
                      {CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.shortTitle}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="فیلتر وضعیت موجودی"
                      value={invStatus}
                      onChange={(e) =>
                        setInvStatus(e.target.value as InventoryStatusFilter)
                      }
                      className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                    >
                      <option value="all">همه وضعیت‌ها</option>
                      <option value="in-stock">فقط موجود</option>
                      <option value="low-stock">کمبود موجودی ({toPersianDigits(lowStockCount)})</option>
                      <option value="out-of-stock">ناموجود ({toPersianDigits(outOfStockCount)})</option>
                      <option value="discounted">تخفیف‌دار</option>
                      <option value="edited">ویرایش‌شده ({toPersianDigits(overrideCount)})</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Operations Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    نمایش {toPersianDigits(filteredInventoryProducts.length)} کالا ·{' '}
                    <span className="text-[#2563EB] dark:text-blue-400 font-bold">
                      {toPersianDigits(overrideCount)} تغییر فعال
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAddProduct();
                      }}
                      className="h-7 px-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>افزودن کالا</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportProductsToCsv(filteredInventoryProducts)}
                      className="h-7 px-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      <span>خروجی اکسل</span>
                    </button>
                    <button
                      type="button"
                      disabled={filteredInventoryProducts.length === 0}
                      onClick={() =>
                        onBulkAdjustPrices(
                          filteredInventoryProducts.map((p) => p.id),
                          -5
                        )
                      }
                      className="h-7 px-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/70 hover:bg-[#F97316] hover:text-white text-[#F97316] text-[11px] font-bold transition-colors disabled:opacity-40"
                    >
                      ۵٪- تخفیف گروهی
                    </button>
                    <button
                      type="button"
                      disabled={filteredInventoryProducts.length === 0}
                      onClick={() =>
                        onBulkAdjustPrices(
                          filteredInventoryProducts.map((p) => p.id),
                          5
                        )
                      }
                      className="h-7 px-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-800/70 hover:bg-[#2563EB] hover:text-white text-[#2563EB] dark:text-blue-400 text-[11px] font-bold transition-colors disabled:opacity-40"
                    >
                      ۵٪+ افزایش گروهی
                    </button>
                    {overrideCount > 0 && (
                      <button
                        type="button"
                        onClick={onResetAllOverrides}
                        className="h-7 px-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>بازنشانی همه</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Products Quick-Edit List */}
              {filteredInventoryProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-10 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
                  محصولی مطابق فیلتر جستجو یافت نشد
                </div>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  {filteredInventoryProducts.map((prod) => {
                    const baseProd = baseProductMap.get(prod.id) ?? prod;
                    const available = prod.inStock !== false;
                    const stockQty = available
                      ? (prod.stockCount ?? getDefaultStockCount(prod) ?? 1)
                      : 0;
                    const hasEdit = Boolean(productOverrides[prod.id]);
                    const draftVal = draftPrices[prod.id] ?? String(prod.price);

                    const commitPrice = (rawValue: string) => {
                      const numeric = Number(normalizeEnglishDigits(rawValue));
                      if (!numeric || numeric < 1000 || numeric === prod.price) {
                        setDraftPrices((prev) => {
                          const next = { ...prev };
                          delete next[prod.id];
                          return next;
                        });
                        return;
                      }
                      const pricePatch = computePriceOverrideUpdate(baseProd, numeric);
                      onUpdateProductOverride(
                        prod.id,
                        pricePatch,
                        `قیمت «${prod.title}» به ${formatToman(pricePatch.price ?? numeric)} تغییر یافت`
                      );
                      setDraftPrices((prev) => {
                        const next = { ...prev };
                        delete next[prod.id];
                        return next;
                      });
                    };

                    return (
                      <div
                        key={prod.id}
                        className={`p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${
                          hasEdit ? 'bg-blue-50/35 dark:bg-blue-950/15' : ''
                        }`}
                      >
                        {/* Product Info */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-slate-700">
                            <ProductVisual
                              kind={prod.visualKind}
                              imageUrl={prod.imageUrl}
                              title={prod.title}
                              brand={prod.brand}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400">
                                {prod.brand}
                              </span>
                              <span className="text-[10px] text-slate-400">·</span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {prod.subcategory}
                              </span>
                              {hasEdit && (
                                <span className="px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/50 text-[#2563EB] dark:text-blue-300 text-[10px] font-bold">
                                  ویرایش‌شده
                                </span>
                              )}
                              {prod.discountPercent && (
                                <span className="px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/40 text-[#F97316] text-[10px] font-extrabold tabular-nums">
                                  {toPersianDigits(prod.discountPercent)}٪ تخفیف
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate mt-0.5">
                              {prod.title}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-400 mt-0.5 tabular-nums">
                              <span>
                                قیمت خرید: {formatToman(getDefaultCostPrice(prod))}
                              </span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                سود واحد: {formatToman(Math.max(0, prod.price - getDefaultCostPrice(prod)))}
                              </span>
                              {prod.isCustomProduct && (
                                <span className="text-[#2563EB] dark:text-blue-400 font-bold">
                                  ثبت‌شده توسط مدیر
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Instant Controls */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {/* Quick +5 Restock Button for Out-of-Stock / Low-Stock */}
                          {(!available || stockQty < 4) && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateProductOverride(
                                  prod.id,
                                  { inStock: true, stockCount: stockQty + 5 },
                                  `۵ عدد به موجودی «${prod.title}» اضافه شد`
                                )
                              }
                              className="h-8 px-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 hover:bg-[#F97316] text-[#F97316] hover:text-white text-[11px] font-bold transition-colors whitespace-nowrap"
                            >
                              +۵ شارژ
                            </button>
                          )}

                          {/* Stock Toggle */}
                          <button
                            type="button"
                            onClick={() => {
                              const nextAvail = !available;
                              onUpdateProductOverride(
                                prod.id,
                                {
                                  inStock: nextAvail,
                                  stockCount: nextAvail
                                    ? Math.max(1, getDefaultStockCount(baseProd))
                                    : 0,
                                },
                                `وضعیت «${prod.title}» به ${
                                  nextAvail ? 'موجود' : 'ناموجود'
                                } تغییر کرد`
                              );
                            }}
                            className={`h-8 px-2.5 rounded-xl text-[11px] font-bold border transition-colors whitespace-nowrap ${
                              available
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-100'
                            }`}
                          >
                            {available ? 'موجود' : 'ناموجود'}
                          </button>

                          {/* Stock Quantity Stepper */}
                          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                            <button
                              type="button"
                              onClick={() => {
                                const nextQty = Math.max(0, stockQty - 1);
                                onUpdateProductOverride(prod.id, {
                                  stockCount: nextQty,
                                  inStock: nextQty > 0,
                                });
                              }}
                              aria-label={`کاهش موجودی ${prod.title}`}
                              className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-[#2563EB] flex items-center justify-center"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="min-w-8 text-center text-[11px] font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                              {toPersianDigits(stockQty)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextQty = stockQty + 1;
                                onUpdateProductOverride(prod.id, {
                                  stockCount: nextQty,
                                  inStock: true,
                                });
                              }}
                              aria-label={`افزایش موجودی ${prod.title}`}
                              className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-[#2563EB] flex items-center justify-center"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Instant Price Input */}
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              aria-label={`قیمت ${prod.title} به تومان`}
                              value={draftVal}
                              onChange={(e) =>
                                setDraftPrices((prev) => ({
                                  ...prev,
                                  [prod.id]: normalizeEnglishDigits(e.target.value),
                                }))
                              }
                              onBlur={(e) => commitPrice(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  commitPrice(e.currentTarget.value);
                                }
                              }}
                              className="w-28 h-8 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-extrabold text-[#0F172A] dark:text-white tabular-nums focus:outline-none"
                            />
                            <span className="text-[10px] text-slate-400">تومان</span>
                          </div>

                          {/* Duplicate Product Button */}
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenDuplicateProduct(prod);
                            }}
                            title="ساخت محصول جدید از روی این کالا"
                            aria-label={`کپی و ساخت مدل جدید از ${prod.title}`}
                            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] text-slate-500 dark:text-slate-300 hover:text-[#2563EB] flex items-center justify-center transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Full Product (if custom) or Quick Discount Modal */}
                          {prod.isCustomProduct ? (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenEditCustomProduct(prod);
                              }}
                              title="ویرایش کامل مشخصات محصول"
                              aria-label={`ویرایش کامل ${prod.title}`}
                              className="w-8 h-8 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-400 hover:bg-[#2563EB] hover:text-white flex items-center justify-center transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenQuickEditProduct(prod);
                              }}
                              title="تنظیم تخفیف و جزئیات قیمت"
                              aria-label={`تنظیمات پیشرفته قیمت ${prod.title}`}
                              className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] text-slate-500 dark:text-slate-300 hover:text-[#2563EB] flex items-center justify-center transition-colors"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {prod.isCustomProduct ? (
                            <button
                              type="button"
                              onClick={() => onDeleteCustomProduct(prod.id, prod.title)}
                              title="حذف محصول اضافه‌شده"
                              aria-label={`حذف ${prod.title}`}
                              className="w-8 h-8 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-500 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            hasEdit && (
                              <button
                                type="button"
                                onClick={() => onResetProductOverride(prod.id, prod.title)}
                                title="بازنشانی قیمت و موجودی پیش‌فرض"
                                aria-label={`بازنشانی ${prod.title}`}
                                className="w-8 h-8 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-500 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'accounting' ? (
            /* Accounting, Automatic Daily/Monthly P&L & Expense Ledger Tab */
            (() => {
              const activePnl =
                accountingPeriod === 'daily'
                  ? accounting.dailyPnl
                  : accounting.monthlyPnl;
              const filteredExpenses = expenses.filter((exp) =>
                expListFilter === 'all'
                  ? true
                  : resolveExpenseScope(exp) === expListFilter
              );
              const periodLabel =
                accountingPeriod === 'daily' ? 'امروز' : 'ماه جاری';

              return (
                <div className="space-y-5">
                  {/* Top Period Switcher & Export Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                        محاسبه خودکار سود ناخالص و خالص ({accountingPeriod === 'daily' ? 'روزانه' : 'ماهانه'})
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {accountingPeriod === 'daily'
                          ? 'کسر هزینه‌های ثبت‌شده امروز + سهم روزانه هزینه‌های ثابت ماهانه (۱/۳۰) از سود ناخالص امروز'
                          : 'کسر کل هزینه‌های ثابت ماهانه و روزانه ثبت‌شده از سود ناخالص فروش ماه جاری'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 p-1 border border-slate-200/80 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setAccountingPeriod('daily')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            accountingPeriod === 'daily'
                              ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          روزانه (امروز)
                        </button>
                        <button
                          type="button"
                          onClick={() => setAccountingPeriod('monthly')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            accountingPeriod === 'monthly'
                              ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          ماهانه
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => exportAccountingToCsv(accounting, savedOrders, expenses)}
                        className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>خروجی اکسل حسابداری</span>
                      </button>
                    </div>
                  </div>

                  {/* Repair Center Revenue Integration Strip */}
                  <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200/70 dark:border-blue-900/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                    <div className="flex items-center gap-2 font-bold text-[#0F172A] dark:text-white">
                      <Wrench className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                      <span>درآمد ثبت‌شده بخش تعمیرات موبایل:</span>
                      <span className="text-[#2563EB] dark:text-blue-400 font-extrabold tabular-nums">
                        {formatToman(repairStats.finalizedRevenue)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('repairs')}
                      className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400 hover:underline"
                    >
                      مشاهده و چاپ قبض پرونده‌ها ({toPersianDigits(repairTickets.length)})
                    </button>
                  </div>

                  {/* 4 Dynamic Financial KPIs */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        سود خالص نهایی ({periodLabel})
                      </div>
                      <div
                        className={`text-base sm:text-lg font-extrabold mt-1.5 tabular-nums ${
                          activePnl.netProfitToman >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {activePnl.netProfitToman < 0 ? '−' : ''}
                        {formatCompactRevenue(Math.abs(activePnl.netProfitToman))}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 tabular-nums">
                        حاشیه سود خالص: {toPersianDigits(activePnl.netMarginPercent)}٪
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        سود ناخالص فروش ({periodLabel})
                      </div>
                      <div className="text-base sm:text-lg font-extrabold text-[#2563EB] dark:text-blue-400 mt-1.5 tabular-nums">
                        {formatCompactRevenue(activePnl.grossProfitToman)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 tabular-nums">
                        حاشیه ناخالص: {toPersianDigits(activePnl.grossMarginPercent)}٪ · از {formatCompactRevenue(activePnl.revenueToman)}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        هزینه‌های کسرشده ({periodLabel})
                      </div>
                      <div className="text-base sm:text-lg font-extrabold text-[#F97316] mt-1.5 tabular-nums">
                        {formatCompactRevenue(activePnl.totalExpensesToman)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 tabular-nums truncate">
                        {accountingPeriod === 'daily'
                          ? `مستقیم: ${formatToman(activePnl.directExpensesToman)} + سهم ماهانه: ${formatToman(activePnl.allocatedExpensesToman)}`
                          : `ثابت ماهانه: ${formatCompactRevenue(activePnl.directExpensesToman)} + روزانه: ${formatCompactRevenue(activePnl.allocatedExpensesToman)}`}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-4">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        ارزش کل انبار ({toPersianDigits(accounting.totalStockUnits)} عدد)
                      </div>
                      <div className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-white mt-1.5 tabular-nums">
                        {formatCompactRevenue(accounting.inventoryCostValueToman)}
                      </div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 tabular-nums">
                        ارزش فروش: {formatCompactRevenue(accounting.inventoryRetailValueToman)}
                      </div>
                    </div>
                  </div>

                  {/* Transparent Automatic P&L Formula Strip */}
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-3">
                      خلاصه صورت سود و زیان خودکار ({periodLabel})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-center text-center">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5 border border-slate-200/60 dark:border-slate-700/60">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">فروش کل</div>
                        <div className="text-xs font-extrabold text-[#0F172A] dark:text-white mt-1 tabular-nums">
                          {formatToman(activePnl.revenueToman)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5 border border-slate-200/60 dark:border-slate-700/60">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">− بهای خرید کالا</div>
                        <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                          {formatToman(activePnl.cogsToman)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/35 p-2.5 border border-blue-200/70 dark:border-blue-800/60">
                        <div className="text-[10px] text-[#2563EB] dark:text-blue-400 font-semibold">= سود ناخالص</div>
                        <div className="text-xs font-extrabold text-[#2563EB] dark:text-blue-400 mt-1 tabular-nums">
                          {formatToman(activePnl.grossProfitToman)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 p-2.5 border border-amber-200/70 dark:border-amber-800/60">
                        <div className="text-[10px] text-[#F97316] font-semibold">− هزینه‌های ثبت‌شده</div>
                        <div className="text-xs font-extrabold text-[#F97316] mt-1 tabular-nums">
                          {formatToman(activePnl.totalExpensesToman)}
                        </div>
                      </div>
                      <div
                        className={`col-span-2 sm:col-span-1 rounded-xl p-2.5 border ${
                          activePnl.netProfitToman >= 0
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70'
                            : 'bg-rose-50/80 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70'
                        }`}
                      >
                        <div
                          className={`text-[10px] font-bold ${
                            activePnl.netProfitToman >= 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          = سود خالص نهایی
                        </div>
                        <div
                          className={`text-xs font-extrabold mt-1 tabular-nums ${
                            activePnl.netProfitToman >= 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {activePnl.netProfitToman < 0 ? '−' : ''}
                          {formatToman(Math.abs(activePnl.netProfitToman))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Accounting Recharts Card */}
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                          {accountingChartView === 'trend'
                            ? 'روند ۱۴ روزه سود ناخالص، هزینه‌ها و سود خالص'
                            : 'مقایسه مبلغ فروش و سود ناخالص هر دسته‌بندی (ماه جاری)'}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {accountingChartView === 'trend'
                            ? 'ارقام بر حسب میلیون تومان · با ثبت یا حذف هزینه، نمودار سود خالص به‌صورت آنی به‌روز می‌شود'
                            : 'ارقام بر حسب میلیون تومان'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200/70 dark:border-slate-700">
                          <button
                            type="button"
                            onClick={() => setAccountingChartView('trend')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                              accountingChartView === 'trend'
                                ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            سود خالص روزانه
                          </button>
                          <button
                            type="button"
                            onClick={() => setAccountingChartView('category')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                              accountingChartView === 'category'
                                ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            دسته‌بندی‌ها
                          </button>
                        </div>

                        <div className="hidden sm:flex items-center gap-3 text-[11px] font-bold">
                          {accountingChartView === 'trend' ? (
                            <>
                              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" />
                                سود ناخالص
                              </span>
                              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#F97316]" />
                                هزینه‌ها
                              </span>
                              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <span className="w-2.5 h-0.5 rounded-full bg-[#10B981]" />
                                سود خالص
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" />
                                فروش کل
                              </span>
                              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#10B981]" />
                                سود ناخالص
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div dir="ltr" className="w-full h-[270px] min-w-0">
                      <ResponsiveContainer width="100%" height="100%">
                        {accountingChartView === 'trend' ? (
                          <ComposedChart
                            data={accounting.dailyNetProfitSeries}
                            margin={{ top: 10, right: 14, left: 4, bottom: 4 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                            <XAxis
                              dataKey="label"
                              tick={{ fill: tickColor, fontSize: 10.5, fontFamily: 'Vazirmatn' }}
                              axisLine={{ stroke: gridStroke }}
                              tickLine={false}
                              interval={1}
                            />
                            <YAxis
                              tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                              axisLine={false}
                              tickLine={false}
                              width={48}
                              tickFormatter={(v) => toPersianDigits(v)}
                            />
                            <Tooltip
                              content={<DailyProfitTooltipCard />}
                              cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                            />
                            <ReferenceLine y={0} stroke={tickColor} strokeWidth={1} strokeOpacity={0.5} />
                            <Bar
                              dataKey="grossProfitMillion"
                              fill="#2563EB"
                              radius={[5, 5, 0, 0]}
                              maxBarSize={18}
                            />
                            <Bar
                              dataKey="expenseMillion"
                              fill="#F97316"
                              radius={[5, 5, 0, 0]}
                              maxBarSize={18}
                            />
                            <Line
                              type="monotone"
                              dataKey="netProfitMillion"
                              stroke="#10B981"
                              strokeWidth={2.75}
                              dot={{ r: 3, fill: '#10B981', strokeWidth: 0 }}
                              activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff', fill: '#10B981' }}
                            />
                          </ComposedChart>
                        ) : (
                          <BarChart
                            data={accounting.categoryProfitRows}
                            margin={{ top: 8, right: 14, left: 4, bottom: 4 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                            <XAxis
                              dataKey="name"
                              tick={{ fill: tickColor, fontSize: 10, fontFamily: 'Vazirmatn' }}
                              axisLine={{ stroke: gridStroke }}
                              tickLine={false}
                            />
                            <YAxis
                              tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                              axisLine={false}
                              tickLine={false}
                              width={46}
                              tickFormatter={(v) => toPersianDigits(v)}
                            />
                            <Tooltip
                              formatter={(value, name) => [
                                `${toPersianDigits(String(value ?? 0))} میلیون تومان`,
                                name === 'revenueMillion' ? 'فروش کل' : 'سود ناخالص',
                              ]}
                              contentStyle={{
                                direction: 'rtl',
                                borderRadius: '12px',
                                backgroundColor: isDark ? '#0f172a' : '#ffffff',
                                borderColor: isDark ? '#334155' : '#e2e8f0',
                                fontSize: '11px',
                                fontFamily: 'Vazirmatn',
                              }}
                            />
                            <Bar
                              dataKey="revenueMillion"
                              name="revenueMillion"
                              fill="#2563EB"
                              radius={[6, 6, 0, 0]}
                              maxBarSize={24}
                            />
                            <Bar
                              dataKey="profitMillion"
                              name="profitMillion"
                              fill="#10B981"
                              radius={[6, 6, 0, 0]}
                              maxBarSize={24}
                            />
                          </BarChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Expense Ledger + Low Stock Replenishment Alerts */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Expense Ledger */}
                    <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                            دفتر ثبت هزینه‌های فروشگاه
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            نوع هزینه (روزانه یا ثابت ماهانه) را مشخص کنید تا خودکار از سود کسر شود
                          </p>
                        </div>

                        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-bold">
                          {(
                            [
                              { id: 'all', label: 'همه' },
                              { id: 'daily', label: 'روزانه' },
                              { id: 'monthly', label: 'ماهانه' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setExpListFilter(opt.id)}
                              className={`px-2.5 py-1 rounded-lg transition-colors ${
                                expListFilter === opt.id
                                  ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const cleanTitle = expTitle.trim();
                          const numericAmount = Number(normalizeEnglishDigits(expAmount));
                          if (!cleanTitle || !numericAmount || numericAmount < 1000) return;
                          const todayFa = new Intl.DateTimeFormat('fa-IR', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                          }).format(new Date());
                          onAddExpense({
                            title: cleanTitle,
                            category: expCategory,
                            scope: expScope,
                            amount: numericAmount,
                            date: todayFa,
                            isoDate: getTodayIsoDate(),
                            note: expNote.trim() || undefined,
                          });
                          setExpTitle('');
                          setExpAmount('');
                          setExpNote('');
                        }}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/70"
                      >
                        <input
                          type="text"
                          required
                          value={expTitle}
                          onChange={(e) => setExpTitle(e.target.value)}
                          placeholder="شرح هزینه (مثلاً پیک سفارش‌های امروز)"
                          className="sm:col-span-5 h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                        />
                        <select
                          aria-label="دسته‌بندی هزینه"
                          value={expCategory}
                          onChange={(e) => {
                            const nextCat = e.target.value as ExpenseCategory;
                            setExpCategory(nextCat);
                            setExpScope(getSuggestedExpenseScope(nextCat));
                          }}
                          className="sm:col-span-3 h-9 px-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#0F172A] dark:text-white focus:outline-none"
                        >
                          {EXPENSE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="دوره اعمال هزینه"
                          value={expScope}
                          onChange={(e) => setExpScope(e.target.value as ExpenseScope)}
                          className="sm:col-span-2 h-9 px-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#0F172A] dark:text-white focus:outline-none"
                        >
                          <option value="daily">روزانه</option>
                          <option value="monthly">ماهانه</option>
                        </select>
                        <input
                          type="text"
                          required
                          inputMode="numeric"
                          dir="ltr"
                          value={expAmount}
                          onChange={(e) => setExpAmount(normalizeEnglishDigits(e.target.value))}
                          placeholder="مبلغ (تومان)"
                          className="sm:col-span-2 h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                        />
                        <input
                          type="text"
                          value={expNote}
                          onChange={(e) => setExpNote(e.target.value)}
                          placeholder="توضیح کوتاه (اختیاری)"
                          className="sm:col-span-9 h-8 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                        />
                        <button
                          type="submit"
                          className="sm:col-span-3 h-8 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                        >
                          ثبت و کسر از سود
                        </button>
                      </form>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
                        {filteredExpenses.length === 0 ? (
                          <div className="py-6 text-center text-xs text-slate-400">
                            هزینه‌ای در این فیلتر ثبت نشده است
                          </div>
                        ) : (
                          filteredExpenses.map((exp) => {
                            const scope = resolveExpenseScope(exp);
                            return (
                              <div
                                key={exp.id}
                                className="py-2.5 flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100 truncate">
                                      {exp.title}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                                        scope === 'daily'
                                          ? 'bg-amber-100 dark:bg-amber-900/40 text-[#F97316]'
                                          : 'bg-blue-100 dark:bg-blue-900/40 text-[#2563EB] dark:text-blue-300'
                                      }`}
                                    >
                                      {scope === 'daily' ? 'روزانه' : 'ماهانه'}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                                    <span>{exp.category}</span>
                                    <span>·</span>
                                    <span className="tabular-nums">{exp.date}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-xs font-extrabold text-[#F97316] tabular-nums">
                                    {formatToman(exp.amount)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteExpense(exp.id)}
                                    aria-label={`حذف هزینه ${exp.title}`}
                                    className="w-7 h-7 rounded-lg text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-500 flex items-center justify-center transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Category Expense Breakdown Bars */}
                      {accounting.expenseBreakdown.length > 0 && (
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                            سهم هزینه‌ها بر اساس دسته‌بندی
                          </div>
                          <div className="space-y-1.5">
                            {accounting.expenseBreakdown.slice(0, 4).map((row) => (
                              <div key={row.category} className="space-y-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                                    {row.category}
                                  </span>
                                  <span className="font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                                    {formatToman(row.amountToman)} ({toPersianDigits(row.sharePercent)}٪)
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#F97316]"
                                    style={{ width: `${Math.min(100, row.sharePercent)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Low Stock & Out-of-Stock Replenishment Alerts */}
                    <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-[#F97316]" />
                            <span>هشدار شارژ انبار</span>
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            کالاهای ناموجود یا دارای موجودی کمتر از ۴ عدد
                          </p>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                        {[...accounting.outOfStockProducts, ...accounting.lowStockProducts].length === 0 ? (
                          <div className="py-8 text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            موجودی تمام کالاهای فروشگاه در وضعیت مناسب است
                          </div>
                        ) : (
                          [...accounting.outOfStockProducts, ...accounting.lowStockProducts]
                            .slice(0, 10)
                            .map((item) => {
                              const qty =
                                item.inStock === false
                                  ? 0
                                  : (item.stockCount ?? getDefaultStockCount(item));
                              return (
                                <div
                                  key={item.id}
                                  className="py-2.5 flex items-center justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#0F172A] dark:text-slate-100 truncate">
                                      {item.title}
                                    </div>
                                    <div className="text-[10px] mt-0.5 tabular-nums">
                                      {qty === 0 ? (
                                        <span className="text-rose-500 font-bold">ناموجود در انبار</span>
                                      ) : (
                                        <span className="text-[#F97316] font-bold">
                                          فقط {toPersianDigits(qty)} عدد باقی‌مانده
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateProductOverride(
                                        item.id,
                                        { inStock: true, stockCount: qty + 5 },
                                        `۵ عدد به موجودی «${item.title}» اضافه شد`
                                      )
                                    }
                                    className="h-7 px-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 hover:bg-[#2563EB] text-[#2563EB] dark:text-blue-400 hover:text-white text-[11px] font-bold shrink-0 transition-colors"
                                  >
                                    +۵ شارژ سریع
                                  </button>
                                </div>
                              );
                            })
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : activeTab === 'repairs' ? (
            /* Mobile Repair Requests Management Tab */
            <div className="space-y-4">
              {highDemandPartAlertCount > 0 && (
                <div className="rounded-2xl bg-rose-50/90 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-800/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex items-center gap-2 font-bold text-rose-800 dark:text-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>
                      هشدار تعمیرگاه: {toPersianDigits(highDemandPartAlertCount)} قطعه پرمصرف در حال اتمام یا ناموجود است
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('parts')}
                    className="h-8 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors"
                  >
                    مدیریت انبار قطعات
                  </button>
                </div>
              )}

              {/* Repair KPI Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    کل پرونده‌ها
                  </div>
                  <div className="text-lg font-extrabold text-[#0F172A] dark:text-white mt-1 tabular-nums">
                    {toPersianDigits(repairTickets.length)}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    در حال انجام
                  </div>
                  <div className="text-lg font-extrabold text-[#F97316] mt-1 tabular-nums">
                    {toPersianDigits(repairStats.active)}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    آماده تحویل
                  </div>
                  <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                    {toPersianDigits(repairStats.ready)}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    درآمد ثبت‌شده تعمیرات
                  </div>
                  <div className="text-base font-extrabold text-[#2563EB] dark:text-blue-400 mt-1 tabular-nums">
                    {formatCompactRevenue(repairStats.finalizedRevenue)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                    مدیریت پذیرش، وضعیت و چاپ قبض تعمیرات موبایل
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    تغییر وضعیت هر پرونده بلافاصله در بخش «پیگیری تعمیر» سایت نمایش داده می‌شود
                  </p>
                </div>

                <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 p-1 border border-slate-200/80 dark:border-slate-700 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setRepairFilter('all')}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      repairFilter === 'all'
                        ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    همه ({toPersianDigits(repairTickets.length)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepairFilter('active')}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      repairFilter === 'active'
                        ? 'bg-[#F97316] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    در حال انجام ({toPersianDigits(repairStats.active)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepairFilter('ready')}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      repairFilter === 'ready'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    آماده تحویل ({toPersianDigits(repairStats.ready)})
                  </button>
                </div>
              </div>

              {filteredRepairTickets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-10 text-center space-y-2">
                  <Wrench className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
                  <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                    پرونده تعمیری با این فیلتر یافت نشد
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  {filteredRepairTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="text-xs font-extrabold text-[#2563EB] dark:text-blue-400 tabular-nums"
                          >
                            {ticket.trackingCode}
                          </span>
                          <span className="text-[11px] text-slate-400 tabular-nums">
                            {ticket.createdAt}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            {ticket.deliveryMethod === 'courier' ? 'پیک' : 'حضوری'}
                          </span>
                        </div>
                        <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                          {ticket.serviceTitle} ·{' '}
                          <span dir="ltr" className="inline-block">
                            {ticket.deviceModel}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {ticket.customerName} · {ticket.phone}
                          {ticket.note ? ` · «${ticket.note}»` : ''}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            aria-label={`هزینه نهایی ${ticket.trackingCode}`}
                            defaultValue={ticket.finalPrice ? String(ticket.finalPrice) : ''}
                            placeholder={String(ticket.estimatedMinPrice)}
                            onBlur={(e) => {
                              const num = Number(normalizeEnglishDigits(e.target.value));
                              if (num >= 50_000 && num !== ticket.finalPrice) {
                                onUpdateRepairTicket(ticket.id, { finalPrice: num });
                              }
                            }}
                            className="w-28 h-8 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                          />
                          <span className="text-[10px] text-slate-400">تومان</span>
                        </div>

                        <select
                          aria-label={`وضعیت تعمیر ${ticket.trackingCode}`}
                          value={ticket.statusStep}
                          onChange={(e) =>
                            onUpdateRepairTicket(ticket.id, {
                              statusStep: Number(e.target.value) as RepairStatusStep,
                            })
                          }
                          className="h-8 px-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-[11px] font-bold text-[#2563EB] dark:text-blue-300 focus:outline-none"
                        >
                          {REPAIR_STATUS_STEPS.map((st) => (
                            <option key={st.step} value={st.step}>
                              {toPersianDigits(st.step + 1)}. {st.label}
                            </option>
                          ))}
                        </select>

                        {onPrintRepairReceipt && (
                          <button
                            type="button"
                            onClick={() => onPrintRepairReceipt(ticket)}
                            title="چاپ رسید و قبض پذیرش تعمیر"
                            aria-label={`چاپ قبض پذیرش ${ticket.trackingCode}`}
                            className="h-8 px-2.5 rounded-xl bg-[#0F172A] dark:bg-slate-800 hover:bg-[#2563EB] text-white text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>چاپ قبض</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onDeleteRepairTicket(ticket.id)}
                          aria-label={`حذف پرونده ${ticket.trackingCode}`}
                          className="w-8 h-8 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-500 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'settings' ? (
            /* Store Contact & Identity Settings Tab */
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSaveStoreSettings?.({
                  ...settingsDraft,
                  storeName:
                    settingsDraft.storeName.trim() || DEFAULT_STORE_SETTINGS.storeName,
                });
              }}
              className="space-y-4"
            >
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                    تنظیمات اطلاعات تماس و هویت فروشگاه
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    تغییرات بلافاصله در فوتر سایت، پنجره تماس، دکمه واتساپ، فاکتورها و قبض تعمیرات اعمال می‌شود
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSettingsDraft(DEFAULT_STORE_SETTINGS)}
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>پیش‌فرض</span>
                  </button>
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>ذخیره اطلاعات</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>نام فروشگاه</span>
                  <input
                    type="text"
                    required
                    value={settingsDraft.storeName}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        storeName: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>شعار یا توضیح کوتاه زیر عنوان</span>
                  <input
                    type="text"
                    value={settingsDraft.tagline}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        tagline: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>تلفن ثابت</span>
                  <input
                    type="text"
                    value={settingsDraft.phoneLandline}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        phoneLandline: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white tabular-nums focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>تلفن همراه / پشتیبانی</span>
                  <input
                    type="text"
                    value={settingsDraft.phoneMobile}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        phoneMobile: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white tabular-nums focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>شماره واتساپ (برای دکمه مشاوره سریع)</span>
                  <input
                    type="tel"
                    dir="ltr"
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        whatsappNumber: e.target.value,
                      }))
                    }
                    placeholder="09123456789"
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white tabular-nums focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>ساعات کاری</span>
                  <input
                    type="text"
                    value={settingsDraft.workingHours}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        workingHours: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="md:col-span-2 space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>نشانی دقیق فروشگاه</span>
                  <input
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>شناسه اینستاگرام (بدون @)</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={settingsDraft.instagramHandle}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        instagramHandle: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>متن کپی‌رایت فوتر</span>
                  <input
                    type="text"
                    value={settingsDraft.footerCopyright}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        footerCopyright: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="md:col-span-2 space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>لینک نقشه گوگل‌مپ / نشان / بلد (برای دکمه مسیریابی مستقیم در فوتر)</span>
                  <input
                    type="url"
                    dir="ltr"
                    value={settingsDraft.mapUrl ?? ''}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        mapUrl: e.target.value,
                      }))
                    }
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </label>

                <label className="md:col-span-2 space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>متن شرایط و ضمانت روی قبض پذیرش تعمیرات</span>
                  <textarea
                    rows={2}
                    value={settingsDraft.receiptWarrantyNote}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        receiptWarrantyNote: e.target.value,
                      }))
                    }
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none resize-none"
                  />
                </label>

                <label className="md:col-span-2 flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settingsDraft.showDemoNotice}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        showDemoNotice: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 rounded accent-[#2563EB]"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    نمایش برچسب «قیمت‌ها جنبه نمایش دمو دارند» در فوتر و فاکتورها
                  </span>
                </label>
              </div>
            </form>
          ) : activeTab === 'banners' ? (
            <BannerSlidesManagerPanel
              slides={bannerSlides}
              products={products}
              customImages={customImages}
              onChangeSlides={(next) => onChangeBannerSlides?.(next)}
              onNotify={onNotify}
            />
          ) : activeTab === 'parts' ? (
            /* Repair Workshop Spare-Parts Inventory Tab */
            <RepairPartsPanel
              parts={repairParts}
              onAddPart={(payload) => onAddRepairPart?.(payload)}
              onUpdatePart={(partId, patch) => onUpdateRepairPart?.(partId, patch)}
              onAdjustStock={(partId, delta) => onAdjustRepairPartStock?.(partId, delta)}
              onDeletePart={(partId, name) => onDeleteRepairPart?.(partId, name)}
              onNotify={onNotify}
            />
          ) : (
            /* Orders Tab */
            <div className="space-y-4">
              {savedOrders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-10 text-center space-y-2">
                  <ShoppingBag className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
                  <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                    هنوز سفارشی در این نشست ثبت نشده است
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                    پس از ثبت خرید از سبد خرید، سفارش‌ها بلافاصله در این فهرست نمایش داده می‌شوند و آمار فروش و سود در حسابداری به‌صورت خودکار به‌روزرسانی خواهد شد.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {savedOrders.map((order) => {
                    const orderProfit = order.items.reduce((sum, item) => {
                      const prod = products.find((p) => p.id === item.product.id) ?? item.product;
                      const cost = getDefaultCostPrice(prod);
                      return sum + Math.max(0, item.product.price - cost) * item.quantity;
                    }, 0);
                    return (
                      <div
                        key={order.orderNumber}
                        className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#2563EB] dark:text-blue-400 tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {order.issuedAt}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          {order.items.map((item) => (
                            <div
                              key={`${order.orderNumber}-${item.product.id}-${item.variant}`}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="truncate">
                                {item.product.title} ({item.variant})
                              </span>
                              <span className="font-bold shrink-0 tabular-nums">
                                ×{toPersianDigits(item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-xs gap-2">
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
                            سود خالص سفارش: {formatToman(orderProfit)}
                          </span>
                          <span className="font-extrabold text-[#0F172A] dark:text-white tabular-nums shrink-0">
                            {formatToman(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
