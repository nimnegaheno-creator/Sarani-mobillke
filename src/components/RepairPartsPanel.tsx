import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Cpu,
  Download,
  Flame,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  REPAIR_PART_CATEGORIES,
  RepairPart,
  RepairPartCategory,
  exportRepairPartsToCsv,
  getPartCategoryLabel,
  getPartStockStatus,
} from '../data/repairPartsData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { normalizeEnglishDigits } from '../utils/productOverrides';

type PartStatusFilter =
  | 'all'
  | 'high-demand-alert'
  | 'low'
  | 'out'
  | 'ok';

interface RepairPartsPanelProps {
  parts: RepairPart[];
  onAddPart: (part: Omit<RepairPart, 'id' | 'lastRestockedAt'>) => void;
  onUpdatePart: (partId: string, patch: Partial<Omit<RepairPart, 'id'>>) => void;
  onAdjustStock: (partId: string, delta: number) => void;
  onDeletePart: (partId: string, name: string) => void;
  onNotify?: (message: string) => void;
}

interface PartFormState {
  name: string;
  sku: string;
  category: RepairPartCategory;
  compatibleModels: string;
  supplier: string;
  stockQty: string;
  minStock: string;
  unitCost: string;
  isHighDemand: boolean;
}

const EMPTY_FORM: PartFormState = {
  name: '',
  sku: '',
  category: 'screen',
  compatibleModels: '',
  supplier: '',
  stockQty: '5',
  minStock: '3',
  unitCost: '',
  isHighDemand: true,
};

export const RepairPartsPanel: React.FC<RepairPartsPanelProps> = ({
  parts,
  onAddPart,
  onUpdatePart,
  onAdjustStock,
  onDeletePart,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<RepairPartCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<PartStatusFilter>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPartId, setEditingPartId] = useState<string | null>(null);
  const [form, setForm] = useState<PartFormState>(EMPTY_FORM);
  const [copiedShoppingList, setCopiedShoppingList] = useState(false);

  const stats = useMemo(() => {
    let outCount = 0;
    let lowCount = 0;
    let totalUnits = 0;
    let totalValue = 0;
    const highDemandAlerts: RepairPart[] = [];

    for (const part of parts) {
      const status = getPartStockStatus(part);
      totalUnits += Math.max(0, part.stockQty);
      totalValue += Math.max(0, part.stockQty) * part.unitCost;
      if (status === 'out') outCount += 1;
      if (status === 'low') lowCount += 1;
      if (part.isHighDemand && (status === 'out' || status === 'low')) {
        highDemandAlerts.push(part);
      }
    }

    highDemandAlerts.sort((a, b) => a.stockQty - b.stockQty);

    return {
      outCount,
      lowCount,
      totalUnits,
      totalValue,
      highDemandAlerts,
      totalAlertCount: outCount + lowCount,
    };
  }, [parts]);

  const filteredParts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parts.filter((part) => {
      if (categoryFilter !== 'all' && part.category !== categoryFilter) {
        return false;
      }
      const st = getPartStockStatus(part);
      if (
        statusFilter === 'high-demand-alert' &&
        !(part.isHighDemand && (st === 'out' || st === 'low'))
      ) {
        return false;
      }
      if (statusFilter === 'out' && st !== 'out') return false;
      if (statusFilter === 'low' && st !== 'low') return false;
      if (statusFilter === 'ok' && st !== 'ok') return false;

      if (!q) return true;
      return (
        part.name.toLowerCase().includes(q) ||
        part.sku.toLowerCase().includes(q) ||
        part.compatibleModels.toLowerCase().includes(q) ||
        part.supplier.toLowerCase().includes(q)
      );
    });
  }, [parts, search, categoryFilter, statusFilter]);

  const openNewForm = () => {
    setEditingPartId(null);
    setForm(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEditForm = (part: RepairPart) => {
    setEditingPartId(part.id);
    setForm({
      name: part.name,
      sku: part.sku,
      category: part.category,
      compatibleModels: part.compatibleModels,
      supplier: part.supplier,
      stockQty: String(part.stockQty),
      minStock: String(part.minStock),
      unitCost: String(part.unitCost),
      isHighDemand: part.isHighDemand,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingPartId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    if (!cleanName) return;

    const stockQty = Math.max(0, Number(normalizeEnglishDigits(form.stockQty)) || 0);
    const minStock = Math.max(1, Number(normalizeEnglishDigits(form.minStock)) || 1);
    const unitCost = Math.max(0, Number(normalizeEnglishDigits(form.unitCost)) || 0);

    const payload = {
      name: cleanName,
      sku: form.sku.trim() || `PRT-${Math.floor(100 + Math.random() * 899)}`,
      category: form.category,
      compatibleModels: form.compatibleModels.trim() || 'مدل‌های منتخب',
      supplier: form.supplier.trim() || 'تامین‌کننده اصلی',
      stockQty,
      minStock,
      unitCost,
      isHighDemand: form.isHighDemand,
    };

    if (editingPartId) {
      onUpdatePart(editingPartId, payload);
    } else {
      onAddPart(payload);
    }
    closeForm();
  };

  const handleCopyShoppingList = async () => {
    const needed = parts.filter((p) => {
      const st = getPartStockStatus(p);
      return st === 'out' || st === 'low';
    });

    if (needed.length === 0) {
      onNotify?.('موجودی تمام قطعات کامل است؛ موردی برای خرید نیاز نیست');
      return;
    }

    const lines = [
      'لیست خرید تامین قطعات تعمیرگاه موبایل سارانی (پاناتل):',
      ...needed.map((p, idx) => {
        const suggested = Math.max(1, p.minStock * 2 - p.stockQty);
        const flag = p.isHighDemand ? ' [پرمصرف - فوری]' : '';
        return `${toPersianDigits(idx + 1)}. ${p.name} (${p.sku})${flag} — موجودی: ${toPersianDigits(
          p.stockQty
        )} | پیشنهاد خرید: ${toPersianDigits(suggested)} عدد`;
      }),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedShoppingList(true);
      onNotify?.(
        `لیست سفارش خرید (${toPersianDigits(needed.length)} قطعه) کپی شد`
      );
      setTimeout(() => setCopiedShoppingList(false), 2000);
    } catch {
      onNotify?.('امکان کپی خودکار در این مرورگر فعال نیست');
    }
  };

  const formatCompactValue = (amount: number) => {
    if (amount >= 1_000_000) {
      return `${toPersianDigits((amount / 1_000_000).toFixed(1))} میلیون تومان`;
    }
    return formatToman(amount);
  };

  return (
    <div className="space-y-4">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            کل اقلام انبار قطعات
          </div>
          <div className="text-lg font-extrabold text-[#0F172A] dark:text-white mt-1 tabular-nums">
            {toPersianDigits(parts.length)} ردیف
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
            مجموع {toPersianDigits(stats.totalUnits)} عدد قطعه
          </div>
        </div>

        <div
          className={`rounded-2xl border p-3.5 ${
            stats.highDemandAlerts.length > 0
              ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70'
              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800'
          }`}
        >
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
            <Flame
              className={`w-3.5 h-3.5 ${
                stats.highDemandAlerts.length > 0
                  ? 'text-rose-500'
                  : 'text-slate-400'
              }`}
            />
            <span>هشدار قطعات پرمصرف</span>
          </div>
          <div
            className={`text-lg font-extrabold mt-1 tabular-nums ${
              stats.highDemandAlerts.length > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {toPersianDigits(stats.highDemandAlerts.length)} مورد
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            {stats.highDemandAlerts.length > 0
              ? 'نیازمند شارژ فوری کارگاه'
              : 'همه قطعات پرمصرف تکمیل است'}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            ناموجود و رو به اتمام
          </div>
          <div className="text-lg font-extrabold text-[#F97316] mt-1 tabular-nums">
            {toPersianDigits(stats.totalAlertCount)} قطعه
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
            {toPersianDigits(stats.outCount)} ناموجود · {toPersianDigits(stats.lowCount)} کمبود
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            ارزش ریالی موجودی قطعات
          </div>
          <div className="text-base font-extrabold text-[#2563EB] dark:text-blue-400 mt-1 tabular-nums">
            {formatCompactValue(stats.totalValue)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            محاسبه بر اساس قیمت خرید
          </div>
        </div>
      </div>

      {/* Urgent High-Demand Low/Out-of-Stock Alert Banner */}
      {stats.highDemandAlerts.length > 0 && (
        <div className="rounded-2xl bg-rose-50/90 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-800/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-rose-900 dark:text-rose-200">
                  هشدار فوری اتمام موجودی قطعات پرمصرف تعمیرگاه
                </h3>
                <p className="text-[11px] text-rose-700/90 dark:text-rose-300/80">
                  {toPersianDigits(stats.highDemandAlerts.length)} قطعه کلیدی و پرمصرف به آستانه سفارش رسیده‌اند یا تمام شده‌اند
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShoppingList}
                className="h-8 px-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 hover:bg-rose-600 hover:text-white text-rose-700 dark:text-rose-300 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
              >
                {copiedShoppingList ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>کپی لیست خرید تامین</span>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('high-demand-alert')}
                className="h-8 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors"
              >
                فقط هشدارها
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {stats.highDemandAlerts.slice(0, 6).map((part) => {
              const isOut = part.stockQty <= 0;
              return (
                <div
                  key={part.id}
                  className="rounded-xl bg-white/95 dark:bg-slate-900/90 border border-rose-200/80 dark:border-rose-900/60 px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-[#0F172A] dark:text-white truncate">
                      {part.name}
                    </div>
                    <div className="text-[10px] font-bold tabular-nums mt-0.5">
                      {isOut ? (
                        <span className="text-rose-600 dark:text-rose-400">
                          ناموجود (حداقل {toPersianDigits(part.minStock)} عدد)
                        </span>
                      ) : (
                        <span className="text-[#F97316]">
                          فقط {toPersianDigits(part.stockQty)} عدد (حداقل{' '}
                          {toPersianDigits(part.minStock)})
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAdjustStock(part.id, 5)}
                    className="h-7 px-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white text-[10px] font-bold shrink-0 transition-colors"
                  >
                    +۵ شارژ
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search, Filters & Actions Bar */}
      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی نام قطعه، کد SKU، مدل گوشی یا تامین‌کننده..."
              className="w-full h-9 pr-9 pl-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="فیلتر دسته‌بندی قطعات"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as RepairPartCategory | 'all')
              }
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
            >
              <option value="all">همه دسته‌ها</option>
              {REPAIR_PART_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>

            <select
              aria-label="فیلتر وضعیت موجودی قطعات"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as PartStatusFilter)
              }
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="high-demand-alert">
                هشدار پرمصرف ({toPersianDigits(stats.highDemandAlerts.length)})
              </option>
              <option value="out">
                ناموجود ({toPersianDigits(stats.outCount)})
              </option>
              <option value="low">
                کمبود موجودی ({toPersianDigits(stats.lowCount)})
              </option>
              <option value="ok">موجودی مناسب</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            نمایش {toPersianDigits(filteredParts.length)} قطعه از{' '}
            {toPersianDigits(parts.length)} ردیف
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={openNewForm}
              className="h-8 px-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن قطعه جدید</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShoppingList}
              className="h-8 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 hover:bg-[#F97316] hover:text-white text-[#F97316] text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>لیست خرید</span>
            </button>
            <button
              type="button"
              onClick={() => exportRepairPartsToCsv(filteredParts)}
              className="h-8 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>خروجی اکسل</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Part Inline Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-800/70 p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-white">
              {editingPartId ? 'ویرایش مشخصات قطعه' : 'ثبت قطعه جدید در انبار تعمیرگاه'}
            </h4>
            <button
              type="button"
              onClick={closeForm}
              aria-label="بستن فرم قطعه"
              className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 text-slate-500 hover:text-rose-500 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="sm:col-span-2 space-y-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>نام قطعه *</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="مثلاً: باتری اصلی آیفون ۱۴ پرو"
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>کد قطعه (SKU)</span>
              <input
                type="text"
                dir="ltr"
                value={form.sku}
                onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                placeholder="BAT-IP14P"
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>دسته‌بندی</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    category: e.target.value as RepairPartCategory,
                  }))
                }
                className="w-full h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
              >
                {REPAIR_PART_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>مدل‌های سازگار</span>
              <input
                type="text"
                value={form.compatibleModels}
                onChange={(e) =>
                  setForm((p) => ({ ...p, compatibleModels: e.target.value }))
                }
                placeholder="iPhone 14 Pro / 14 Pro Max"
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>تامین‌کننده</span>
              <input
                type="text"
                value={form.supplier}
                onChange={(e) =>
                  setForm((p) => ({ ...p, supplier: e.target.value }))
                }
                placeholder="نام فروشگاه / پخش قطعه"
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-normal text-[#0F172A] dark:text-white focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>موجودی فعلی / حداقل هشدار</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={form.stockQty}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      stockQty: normalizeEnglishDigits(e.target.value),
                    }))
                  }
                  placeholder="موجودی"
                  aria-label="موجودی فعلی قطعه"
                  className="w-1/2 h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={form.minStock}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      minStock: normalizeEnglishDigits(e.target.value),
                    }))
                  }
                  placeholder="حداقل"
                  aria-label="آستانه هشدار موجودی"
                  className="w-1/2 h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#F97316] tabular-nums focus:outline-none focus:border-[#F97316]"
                />
              </div>
            </label>

            <label className="space-y-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>قیمت خرید واحد (تومان)</span>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={form.unitCost}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    unitCost: normalizeEnglishDigits(e.target.value),
                  }))
                }
                placeholder="1250000"
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={form.isHighDemand}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isHighDemand: e.target.checked }))
                }
                className="w-4 h-4 rounded accent-rose-600"
              />
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              <span>علامت‌گذاری به‌عنوان قطعه پرمصرف (نمایش هشدار فوری)</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeForm}
                className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition-colors"
              >
                {editingPartId ? 'ثبت تغییرات' : 'افزودن به انبار'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Parts List */}
      {filteredParts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-10 text-center space-y-2">
          <Cpu className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
          <div className="text-sm font-bold text-[#0F172A] dark:text-white">
            قطعه‌ای مطابق فیلتر انتخاب‌شده یافت نشد
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {filteredParts.map((part) => {
            const status = getPartStockStatus(part);
            const rowHighlight =
              status === 'out'
                ? 'bg-rose-50/45 dark:bg-rose-950/15'
                : status === 'low' && part.isHighDemand
                ? 'bg-amber-50/40 dark:bg-amber-950/15'
                : '';

            return (
              <div
                key={part.id}
                className={`p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${rowHighlight}`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      dir="ltr"
                      className="text-[11px] font-extrabold text-[#2563EB] dark:text-blue-400 tabular-nums"
                    >
                      {part.sku}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      {getPartCategoryLabel(part.category)}
                    </span>

                    {part.isHighDemand && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-[10px] font-extrabold">
                        <Flame className="w-3 h-3" />
                        <span>پرمصرف</span>
                      </span>
                    )}

                    {status === 'out' ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold">
                        ناموجود
                      </span>
                    ) : status === 'low' ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/50 text-[#F97316] text-[10px] font-extrabold">
                        کمبود موجودی
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                        مناسب
                      </span>
                    )}
                  </div>

                  <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                    {part.name}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>سازگار با: {part.compatibleModels}</span>
                    <span>· تامین: {part.supplier}</span>
                    <span>· قیمت خرید: {formatToman(part.unitCost)}</span>
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">
                      · ارزش کل: {formatToman(part.stockQty * part.unitCost)}
                    </span>
                  </div>
                </div>

                {/* Instant Stock & Management Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {status !== 'ok' && (
                    <button
                      type="button"
                      onClick={() => onAdjustStock(part.id, 5)}
                      className="h-8 px-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white text-[11px] font-bold transition-colors whitespace-nowrap"
                    >
                      +۵ شارژ
                    </button>
                  )}

                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => onAdjustStock(part.id, -1)}
                      disabled={part.stockQty <= 0}
                      title="مصرف ۱ عدد"
                      aria-label={`مصرف یک عدد از ${part.name}`}
                      className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-rose-500 disabled:opacity-40 flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <div className="min-w-14 text-center text-[11px] font-extrabold text-[#0F172A] dark:text-white tabular-nums px-1">
                      {toPersianDigits(part.stockQty)}
                      <span className="text-[9px] font-semibold text-slate-400">
                        /{toPersianDigits(part.minStock)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdjustStock(part.id, 1)}
                      title="افزودن ۱ عدد"
                      aria-label={`افزودن یک عدد به ${part.name}`}
                      className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-emerald-600 flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePart(part.id, { isHighDemand: !part.isHighDemand })
                    }
                    title={
                      part.isHighDemand
                        ? 'حذف از فهرست پرمصرف'
                        : 'افزودن به فهرست پرمصرف'
                    }
                    aria-label={`تغییر وضعیت پرمصرف ${part.name}`}
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
                      part.isHighDemand
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(part)}
                    title="ویرایش مشخصات قطعه"
                    aria-label={`ویرایش ${part.name}`}
                    className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] text-slate-500 dark:text-slate-300 hover:text-[#2563EB] flex items-center justify-center transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeletePart(part.id, part.name)}
                    title="حذف قطعه از انبار"
                    aria-label={`حذف ${part.name}`}
                    className="w-8 h-8 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-500 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
