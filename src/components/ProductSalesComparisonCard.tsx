import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  GitCompareArrows,
  LineChart as LineChartIcon,
  Percent,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { Product } from '../data/storeData';
import { SavedOrderRecord } from './OrderTrackingModal';
import { formatToman, toPersianDigits } from '../utils/formatters';
import {
  AnalyticsPeriod,
  ComparedProductRow,
  ProductComparisonPreset,
  buildProductComparisonData,
  getPresetProductIds,
} from '../utils/salesAnalytics';

type ComparisonChartMode = 'revenue-profit' | 'trend' | 'units-margin';

interface ProductSalesComparisonCardProps {
  isDark: boolean;
  period: AnalyticsPeriod;
  metric: 'revenue' | 'units';
  products: Product[];
  savedOrders: SavedOrderRecord[];
  gridStroke: string;
  tickColor: string;
}

const COMPARE_COLORS = ['#2563EB', '#F97316', '#10B981', '#8B5CF6', '#EC4899'];

const PRESET_OPTIONS: { id: ProductComparisonPreset; label: string }[] = [
  { id: 'top-revenue', label: 'پرفروش‌ترین‌ها' },
  { id: 'top-profit', label: 'پرسودترین‌ها' },
  { id: 'speakers', label: 'اسپیکر و پارتی‌باکس' },
  { id: 'accessories', label: 'اکسسوری پرگردش' },
];

function formatShortToman(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `${toPersianDigits((amount / 1_000_000_000).toFixed(2))} میلیارد`;
  }
  if (amount >= 1_000_000) {
    return `${toPersianDigits((amount / 1_000_000).toFixed(1))} میلیون`;
  }
  return formatToman(amount);
}

interface BarTooltipProps {
  active?: boolean;
  payload?: { payload?: ComparedProductRow }[];
  mode: 'revenue-profit' | 'units-margin';
}

const ComparisonBarTooltip: React.FC<BarTooltipProps> = ({
  active,
  payload,
  mode,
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

      {mode === 'revenue-profit' ? (
        <>
          <div className="flex items-center justify-between gap-4 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">درآمد کل:</span>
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
            <span className="text-slate-500 dark:text-slate-400">بهای تمام‌شده:</span>
            <span className="font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              {formatToman(row.costToman)}
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">تعداد فروش:</span>
            <span className="font-extrabold text-[#F97316] tabular-nums">
              {toPersianDigits(row.unitsSold)} عدد
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">حاشیه سود:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {toPersianDigits(row.marginPercent)}٪
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">سهم از مقایسه:</span>
            <span className="font-semibold text-[#0F172A] dark:text-slate-200 tabular-nums">
              {toPersianDigits(row.sharePercent)}٪
            </span>
          </div>
        </>
      )}
    </div>
  );
};

interface TrendTooltipProps {
  active?: boolean;
  payload?: {
    dataKey?: string;
    value?: number;
    color?: string;
    payload?: Record<string, string | number>;
  }[];
  rows: ComparedProductRow[];
  metric: 'revenue' | 'units';
}

const ComparisonTrendTooltip: React.FC<TrendTooltipProps> = ({
  active,
  payload,
  rows,
  metric,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const fullLabel = String(payload[0].payload?.fullLabel ?? payload[0].payload?.label ?? '');

  return (
    <div
      dir="rtl"
      className="rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 shadow-lg text-right space-y-1.5 min-w-[220px]"
    >
      <div className="text-xs font-extrabold text-[#0F172A] dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
        {fullLabel}
      </div>
      {payload.map((entry, idx) => {
        const rawKey = String(entry.dataKey ?? '');
        const productId = rawKey.replace(/^(rev_|units_)/, '');
        const row = rows.find((r) => r.product.id === productId);
        if (!row) return null;
        return (
          <div key={productId} className="flex items-center justify-between gap-3 text-[11px]">
            <span className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
              />
              <span className="text-slate-600 dark:text-slate-300 truncate max-w-[125px]">
                {row.shortName}
              </span>
            </span>
            <span className="font-bold text-[#0F172A] dark:text-white tabular-nums shrink-0">
              {metric === 'revenue'
                ? `${toPersianDigits(entry.value ?? 0)} م`
                : `${toPersianDigits(entry.value ?? 0)} عدد`}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const ProductSalesComparisonCard: React.FC<ProductSalesComparisonCardProps> = ({
  isDark,
  period,
  metric,
  products,
  savedOrders,
  gridStroke,
  tickColor,
}) => {
  const [activePreset, setActivePreset] = useState<ProductComparisonPreset | 'custom'>(
    'top-revenue'
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    getPresetProductIds('top-revenue', products, savedOrders, period)
  );
  const [chartMode, setChartMode] = useState<ComparisonChartMode>('revenue-profit');
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activePreset !== 'custom') {
      setSelectedIds(getPresetProductIds(activePreset, products, savedOrders, period));
    }
  }, [activePreset, products, savedOrders, period]);

  useEffect(() => {
    if (!isPickerOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isPickerOpen]);

  const comparison = useMemo(
    () => buildProductComparisonData(selectedIds, period, products, savedOrders),
    [selectedIds, period, products, savedOrders]
  );

  const availableProducts = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return products
      .filter((p) => !selectedIds.includes(p.id))
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
        );
      })
      .slice(0, 12);
  }, [products, selectedIds, pickerQuery]);

  const handleSelectPreset = (preset: ProductComparisonPreset) => {
    setActivePreset(preset);
    setSelectedIds(getPresetProductIds(preset, products, savedOrders, period));
  };

  const handleRemoveProduct = (id: string) => {
    if (selectedIds.length <= 1) return;
    setActivePreset('custom');
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleAddProduct = (id: string) => {
    if (selectedIds.includes(id) || selectedIds.length >= 5) return;
    setActivePreset('custom');
    setSelectedIds((prev) => [...prev, id]);
    setPickerQuery('');
    setIsPickerOpen(false);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-4">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
              <GitCompareArrows className="w-4 h-4" />
            </span>
            <span>مقایسه تحلیلی درآمد و فروش محصولات</span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            تا ۵ محصول را کنار هم بگذارید و درآمد، سود، بهای تمام‌شده، حاشیه سود و روند فروش را مقایسه کنید
          </p>
        </div>

        {/* Chart Mode Segmented Control */}
        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200/60 dark:border-slate-700 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setChartMode('revenue-profit')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 ${
              chartMode === 'revenue-profit'
                ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>درآمد و سود</span>
          </button>
          <button
            type="button"
            onClick={() => setChartMode('trend')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 ${
              chartMode === 'trend'
                ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <LineChartIcon className="w-3.5 h-3.5" />
            <span>روند مقایسه</span>
          </button>
          <button
            type="button"
            onClick={() => setChartMode('units-margin')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 ${
              chartMode === 'units-margin'
                ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>تعداد و حاشیه</span>
          </button>
        </div>
      </div>

      {/* Presets & Product Chip Selector */}
      <div className="space-y-2.5 bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold text-slate-400 ml-1">انتخاب سریع:</span>
          {PRESET_OPTIONS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                activePreset === preset.id
                  ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#2563EB]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {comparison.rows.map((row, idx) => (
            <span
              key={row.product.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[11px] font-bold text-[#0F172A] dark:text-slate-100 max-w-full"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
              />
              <span className="truncate max-w-[160px]">{row.shortName}</span>
              {comparison.rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveProduct(row.product.id)}
                  aria-label={`حذف ${row.product.title} از مقایسه`}
                  className="text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          ))}

          {selectedIds.length < 5 && (
            <div ref={pickerRef} className="relative">
              <button
                type="button"
                onClick={() => setIsPickerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-[#2563EB] dark:text-blue-400 text-[11px] font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>افزودن محصول</span>
              </button>

              {isPickerOpen && (
                <div className="absolute right-0 top-9 z-30 w-72 sm:w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-2.5 space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={pickerQuery}
                      onChange={(e) => setPickerQuery(e.target.value)}
                      placeholder="جستجوی نام یا برند محصول..."
                      autoFocus
                      className="w-full h-8 pr-8 pl-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {availableProducts.length > 0 ? (
                      availableProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleAddProduct(p.id)}
                          className="w-full py-2 px-2 text-right hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-[#0F172A] dark:text-slate-100 truncate">
                              {p.title}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {p.brand} · {formatToman(p.price)}
                            </div>
                          </div>
                          <Plus className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                        </button>
                      ))
                    ) : (
                      <div className="py-4 text-center text-[11px] text-slate-400">
                        محصولی یافت نشد
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      {chartMode === 'revenue-profit' && (
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" />
            <span>درآمد کل (میلیون تومان)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
            <span>سود ناخالص</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-400 dark:bg-slate-500" />
            <span>بهای تمام‌شده</span>
          </span>
        </div>
      )}
      {chartMode === 'units-margin' && (
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#F97316]" />
            <span>تعداد فروش (عدد)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
            <span>حاشیه سود (٪)</span>
          </span>
        </div>
      )}

      {/* Recharts Container */}
      <div dir="ltr" className="w-full h-[270px] sm:h-[300px] min-w-0">
        {comparison.rows.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'revenue-profit' ? (
              <BarChart
                data={comparison.rows}
                margin={{ top: 10, right: 14, left: 4, bottom: 8 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: tickColor, fontSize: 10.5, fontFamily: 'Vazirmatn' }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v) => toPersianDigits(v)}
                />
                <Tooltip
                  content={<ComparisonBarTooltip mode="revenue-profit" />}
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                />
                <Bar
                  dataKey="revenueMillion"
                  name="درآمد"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="profitMillion"
                  name="سود ناخالص"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="costMillion"
                  name="بهای تمام‌شده"
                  fill={isDark ? '#64748B' : '#94A3B8'}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            ) : chartMode === 'trend' ? (
              <LineChart
                data={comparison.trendSeries}
                margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: tickColor, fontSize: 10.5, fontFamily: 'Vazirmatn' }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                  interval={period === 'daily' ? 1 : 0}
                />
                <YAxis
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v) => toPersianDigits(v)}
                />
                <Tooltip
                  content={<ComparisonTrendTooltip rows={comparison.rows} metric={metric} />}
                  cursor={{ stroke: tickColor, strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                {comparison.rows.map((row, idx) => (
                  <Line
                    key={row.product.id}
                    type="monotone"
                    dataKey={metric === 'revenue' ? `rev_${row.product.id}` : `units_${row.product.id}`}
                    stroke={COMPARE_COLORS[idx % COMPARE_COLORS.length]}
                    strokeWidth={2.5}
                    dot={{ r: 2.5, fill: COMPARE_COLORS[idx % COMPARE_COLORS.length], strokeWidth: 0 }}
                    activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
                  />
                ))}
              </LineChart>
            ) : (
              <BarChart
                data={comparison.rows}
                margin={{ top: 10, right: 14, left: 4, bottom: 8 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: tickColor, fontSize: 10.5, fontFamily: 'Vazirmatn' }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  yAxisId="units"
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                  tickFormatter={(v) => toPersianDigits(v)}
                />
                <YAxis
                  yAxisId="margin"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{ fill: '#10B981', fontSize: 11, fontFamily: 'Vazirmatn' }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                  tickFormatter={(v) => `${toPersianDigits(v)}٪`}
                />
                <Tooltip
                  content={<ComparisonBarTooltip mode="units-margin" />}
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                />
                <Bar
                  yAxisId="units"
                  dataKey="unitsSold"
                  fill="#F97316"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  yAxisId="margin"
                  dataKey="marginPercent"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            حداقل یک محصول برای مقایسه انتخاب کنید
          </div>
        )}
      </div>

      {/* Compact Comparison Summary Table */}
      <div className="overflow-x-auto -mx-1 px-1">
        <table className="w-full min-w-[540px] text-right border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-slate-800 text-[10.5px] font-bold text-slate-400">
              <th className="py-2 pl-2">محصول</th>
              <th className="py-2 px-2">تعداد فروش</th>
              <th className="py-2 px-2">درآمد کل</th>
              <th className="py-2 px-2">سود ناخالص</th>
              <th className="py-2 px-2">حاشیه سود</th>
              <th className="py-2 pr-2 w-28">سهم مقایسه</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {comparison.rows.map((row, idx) => {
              const color = COMPARE_COLORS[idx % COMPARE_COLORS.length];
              const isRevLeader =
                comparison.rows.length > 1 && row.product.id === comparison.revenueLeaderId;
              const isMarginLeader =
                comparison.rows.length > 1 && row.product.id === comparison.marginLeaderId;
              return (
                <tr key={row.product.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 pl-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-[#0F172A] dark:text-slate-100 truncate max-w-[200px]">
                          {row.product.title}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className="text-[10px] text-slate-400">{row.product.brand}</span>
                          {isRevLeader && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 text-[9.5px] font-extrabold">
                              <Award className="w-2.5 h-2.5" />
                              بیشترین درآمد
                            </span>
                          )}
                          {isMarginLeader && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-[9.5px] font-extrabold">
                              بهترین حاشیه
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-2 font-bold text-[#F97316] tabular-nums whitespace-nowrap">
                    {toPersianDigits(row.unitsSold)} عدد
                  </td>
                  <td className="py-2.5 px-2 font-extrabold text-[#0F172A] dark:text-white tabular-nums whitespace-nowrap">
                    {formatShortToman(row.revenueToman)}
                  </td>
                  <td className="py-2.5 px-2 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                    {formatShortToman(row.profitToman)}
                  </td>
                  <td className="py-2.5 px-2 font-bold text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap">
                    {toPersianDigits(row.marginPercent)}٪
                  </td>
                  <td className="py-2.5 pr-2">
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${row.sharePercent}%`, backgroundColor: color }}
                        />
                      </div>
                      <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 tabular-nums w-8 text-left">
                        {toPersianDigits(row.sharePercent)}٪
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
