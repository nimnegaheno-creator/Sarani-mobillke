import React, { useEffect, useState } from 'react';
import {
  Check,
  Minus,
  Package,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import { Product } from '../data/storeData';
import { ProductVisual } from './ProductVisual';
import { formatToman, toPersianDigits } from '../utils/formatters';
import {
  ProductOverride,
  getDefaultStockCount,
  normalizeEnglishDigits,
} from '../utils/productOverrides';

interface QuickPriceStockModalProps {
  product: Product | null;
  baseProduct: Product | null;
  hasOverride: boolean;
  onClose: () => void;
  onSave: (productId: string, override: ProductOverride, productTitle: string) => void;
  onReset: (productId: string, productTitle: string) => void;
  onOpenBulkInventory: () => void;
}

export const QuickPriceStockModal: React.FC<QuickPriceStockModalProps> = ({
  product,
  baseProduct,
  hasOverride,
  onClose,
  onSave,
  onReset,
  onOpenBulkInventory,
}) => {
  const [priceInput, setPriceInput] = useState('');
  const [originalPriceInput, setOriginalPriceInput] = useState('');
  const [inStock, setInStock] = useState(true);
  const [stockCount, setStockCount] = useState(1);

  useEffect(() => {
    if (!product) return;
    setPriceInput(String(product.price));
    setOriginalPriceInput(product.originalPrice ? String(product.originalPrice) : '');
    const available = product.inStock !== false;
    setInStock(available);
    setStockCount(
      available ? (product.stockCount ?? getDefaultStockCount(product) ?? 1) : 0
    );
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product || !baseProduct) return null;

  const parsedPrice = Math.max(
    1000,
    Number(normalizeEnglishDigits(priceInput)) || product.price
  );
  const parsedOriginal = Number(normalizeEnglishDigits(originalPriceInput)) || 0;
  const computedDiscount =
    parsedOriginal > parsedPrice
      ? Math.max(1, Math.round(((parsedOriginal - parsedPrice) / parsedOriginal) * 100))
      : 0;

  const priceStepSmall = parsedPrice >= 5_000_000 ? 500_000 : 50_000;
  const priceStepLarge = parsedPrice >= 5_000_000 ? 1_000_000 : 150_000;

  const handleNudgePrice = (delta: number) => {
    const next = Math.max(10_000, parsedPrice + delta);
    setPriceInput(String(next));
  };

  const handleApplyDiscountPreset = (percent: number) => {
    const referencePrice =
      parsedOriginal > parsedPrice
        ? parsedOriginal
        : baseProduct.originalPrice && baseProduct.originalPrice > baseProduct.price
          ? baseProduct.originalPrice
          : baseProduct.price;

    if (percent <= 0) {
      setPriceInput(String(referencePrice));
      setOriginalPriceInput('');
      return;
    }

    const discounted = Math.max(
      10_000,
      Math.round((referencePrice * (100 - percent)) / 100 / 1000) * 1000
    );
    setOriginalPriceInput(String(referencePrice));
    setPriceInput(String(discounted));
  };

  const handleToggleInStock = (nextAvailable: boolean) => {
    setInStock(nextAvailable);
    if (nextAvailable && stockCount <= 0) {
      setStockCount(Math.max(1, getDefaultStockCount(baseProduct)));
    } else if (!nextAvailable) {
      setStockCount(0);
    }
  };

  const handleStockStep = (delta: number) => {
    const next = Math.max(0, stockCount + delta);
    setStockCount(next);
    setInStock(next > 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrice = Math.max(1000, parsedPrice);
    const hasValidOriginal = parsedOriginal > cleanPrice;
    const nextDiscount = hasValidOriginal
      ? Math.max(1, Math.round(((parsedOriginal - cleanPrice) / parsedOriginal) * 100))
      : null;

    onSave(
      product.id,
      {
        price: cleanPrice,
        originalPrice: hasValidOriginal ? parsedOriginal : null,
        discountPercent: nextDiscount,
        inStock: inStock && stockCount > 0,
        stockCount: inStock ? Math.max(1, stockCount) : 0,
      },
      product.title
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-edit-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/55 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Tag className="w-4 h-4" />
            </span>
            <div>
              <h2
                id="quick-edit-modal-title"
                className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-white"
              >
                ویرایش سریع قیمت و موجودی محصول
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                تغییرات بلافاصله در کاتالوگ، سبد خرید و فاکتور اعمال می‌شوند
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره ویرایش سریع"
            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Product Summary */}
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/75 dark:border-slate-700/80">
            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700">
              <ProductVisual
                kind={product.visualKind}
                imageUrl={product.imageUrl}
                title={product.title}
                brand={product.brand}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400">
                  {product.brand}
                </span>
                <span className="text-[10px] text-slate-400">·</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {product.subcategory}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-white truncate mt-0.5">
                {product.title}
              </div>
              <div dir="ltr" className="text-[11px] text-slate-400 truncate text-right mt-0.5">
                {product.englishTitle}
              </div>
            </div>
          </div>

          {/* Instant Stock Control */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                <span>وضعیت و موجودی انبار</span>
              </label>

              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => handleToggleInStock(true)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    inStock
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  موجود
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleInStock(false)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    !inStock
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  ناموجود
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStockStep(-1)}
                  aria-label="کاهش موجودی"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] flex items-center justify-center text-slate-700 dark:text-slate-200"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="تعداد موجودی انبار"
                  value={toPersianDigits(stockCount)}
                  onChange={(e) => {
                    const num = Number(normalizeEnglishDigits(e.target.value)) || 0;
                    setStockCount(num);
                    setInStock(num > 0);
                  }}
                  className="w-16 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-xs font-extrabold text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => handleStockStep(1)}
                  aria-label="افزایش موجودی"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] flex items-center justify-center text-slate-700 dark:text-slate-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  عدد در انبار
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {[3, 10, 25].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setStockCount(preset);
                      setInStock(true);
                    }}
                    className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border transition-colors tabular-nums ${
                      stockCount === preset && inStock
                        ? 'bg-[#2563EB] border-[#2563EB] text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#2563EB]'
                    }`}
                  >
                    {toPersianDigits(preset)} عدد
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Price & Discount Controls */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-[#0F172A] dark:text-white mb-1.5">
                  قیمت فروش فعلی (تومان)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={priceInput}
                  onChange={(e) => setPriceInput(normalizeEnglishDigits(e.target.value))}
                  placeholder="مثلاً 12500000"
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-sm font-extrabold text-[#0F172A] dark:text-white tabular-nums focus:outline-none"
                  dir="ltr"
                />
                <div className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400 mt-1 tabular-nums">
                  {formatToman(parsedPrice)}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                    قیمت قبل تخفیف (اختیاری)
                  </label>
                  {computedDiscount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[#F97316]/15 text-[#F97316] text-[10px] font-extrabold tabular-nums">
                      {toPersianDigits(computedDiscount)}٪ تخفیف
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={originalPriceInput}
                  onChange={(e) =>
                    setOriginalPriceInput(normalizeEnglishDigits(e.target.value))
                  }
                  placeholder="خالی = بدون تخفیف"
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-sm font-bold text-slate-700 dark:text-slate-200 tabular-nums focus:outline-none"
                  dir="ltr"
                />
                <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                  {parsedOriginal > parsedPrice
                    ? formatToman(parsedOriginal)
                    : 'بدون قیمت خط‌خورده'}
                </div>
              </div>
            </div>

            {/* Quick Step Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
                تغییر سریع قیمت:
              </span>
              {[
                { label: `-${toPersianDigits(priceStepLarge.toLocaleString('en-US'))}`, delta: -priceStepLarge },
                { label: `-${toPersianDigits(priceStepSmall.toLocaleString('en-US'))}`, delta: -priceStepSmall },
                { label: `+${toPersianDigits(priceStepSmall.toLocaleString('en-US'))}`, delta: priceStepSmall },
                { label: `+${toPersianDigits(priceStepLarge.toLocaleString('en-US'))}`, delta: priceStepLarge },
              ].map((step) => (
                <button
                  key={step.label}
                  type="button"
                  onClick={() => handleNudgePrice(step.delta)}
                  className="h-7 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#2563EB] hover:text-white text-[11px] font-bold text-slate-700 dark:text-slate-200 transition-colors tabular-nums"
                >
                  {step.label}
                </button>
              ))}
            </div>

            {/* Quick Discount Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
                تخفیف فوری:
              </span>
              {[0, 5, 10, 15, 20].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleApplyDiscountPreset(pct)}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border transition-colors tabular-nums ${
                    computedDiscount === pct
                      ? 'bg-[#F97316] border-[#F97316] text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#F97316]'
                  }`}
                >
                  {pct === 0 ? 'بدون تخفیف' : `${toPersianDigits(pct)}٪`}
                </button>
              ))}
            </div>
          </div>

          {/* Actions Footer */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              {hasOverride && (
                <button
                  type="button"
                  onClick={() => {
                    onReset(product.id, product.title);
                    onClose();
                  }}
                  className="h-10 px-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>بازنشانی</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBulkInventory();
                }}
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                <span>مدیریت گروهی همه کالاها</span>
              </button>
            </div>

            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>ذخیره و اعمال آنی</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
