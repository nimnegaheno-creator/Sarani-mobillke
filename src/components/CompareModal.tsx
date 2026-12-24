import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  GitCompareArrows,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Product } from '../data/storeData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface CompareModalProps {
  isOpen: boolean;
  items: Product[];
  comparableProducts: Product[];
  onClose: () => void;
  onToggleCompare: (product: Product) => void;
  onClearAll: () => void;
  onAddToCart: (product: Product, variant: string, sourceEl?: HTMLElement | null) => void;
}

type PickerGroup = 'phones-tablets' | 'speakers-audio' | 'all';

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  items,
  comparableProducts,
  onClose,
  onToggleCompare,
  onClearAll,
  onAddToCart,
}) => {
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [pickerGroup, setPickerGroup] = useState<PickerGroup>('phones-tablets');

  useEffect(() => {
    if (!isOpen) return;
    if (items.length > 0) {
      const firstCat = items[0].categoryId;
      if (firstCat === 'phones-tablets' || firstCat === 'speakers-audio') {
        setPickerGroup(firstCat);
      }
    }
  }, [isOpen, items]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const pickerOptions = useMemo(() => {
    if (pickerGroup === 'all') return comparableProducts;
    return comparableProducts.filter((p) => p.categoryId === pickerGroup);
  }, [comparableProducts, pickerGroup]);

  const specRows = useMemo(() => {
    if (items.length === 0) return [];

    const orderedKeys: string[] = [];
    items.forEach((item) => {
      if (item.techSpecs) {
        Object.keys(item.techSpecs).forEach((key) => {
          if (!orderedKeys.includes(key)) {
            orderedKeys.push(key);
          }
        });
      }
    });

    const baseRows: {
      label: string;
      values: string[];
      isDiff: boolean;
    }[] = [
      {
        label: 'برند و رده',
        values: items.map((p) => `${p.brand} · ${p.subcategory}`),
        isDiff: new Set(items.map((p) => `${p.brand} · ${p.subcategory}`)).size > 1,
      },
      {
        label: 'وضعیت کالا',
        values: items.map((p) => p.conditionLabel),
        isDiff: new Set(items.map((p) => p.conditionLabel)).size > 1,
      },
    ];

    const dynamicRows = orderedKeys.map((key) => {
      const values = items.map((p) => p.techSpecs?.[key] ?? '—');
      return {
        label: key,
        values,
        isDiff: new Set(values).size > 1,
      };
    });

    const extraRows = [
      {
        label: 'رنگ / مدل‌های موجود',
        values: items.map((p) => p.variants.join(' | ')),
        isDiff: new Set(items.map((p) => p.variants.join(' | '))).size > 1,
      },
      {
        label: 'ویژگی‌های شاخص',
        values: items.map((p) => p.specs.join(' · ')),
        isDiff: new Set(items.map((p) => p.specs.join(' · '))).size > 1,
      },
    ];

    const allRows = [...baseRows, ...dynamicRows, ...extraRows];
    return onlyDifferences ? allRows.filter((r) => r.isDiff) : allRows;
  }, [items, onlyDifferences]);

  const lowestPrice = useMemo(() => {
    if (items.length < 2) return null;
    const prices = items.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min < max ? min : null;
  }, [items]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#0D0F12]/55 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-6xl bg-white dark:bg-[#15181F] rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#262B36] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F7F6F2] dark:bg-[#0D0F12] border-b border-[#E5E1D8] dark:border-[#262B36] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <GitCompareArrows className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="compare-modal-title"
                className="text-base sm:text-lg font-extrabold text-[#111318] dark:text-[#F4F3EF]"
              >
                مقایسه همزمان مشخصات فنی ({toPersianDigits(items.length)} از {toPersianDigits(4)})
              </h2>
              <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                تا ۴ گوشی موبایل، تبلت یا اسپیکر را انتخاب و مشخصات آن‌ها را کنار هم بررسی کنید.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {items.length >= 2 && (
              <button
                type="button"
                onClick={() => setOnlyDifferences((prev) => !prev)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  onlyDifferences
                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>فقط تفاوت‌ها</span>
              </button>
            )}

            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="h-9 px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>پاک کردن لیست</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پنجره مقایسه"
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Model Picker Bar */}
        <div className="px-5 py-3.5 bg-white dark:bg-[#15181F] border-b border-[#E5E1D8] dark:border-[#262B36] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
              انتخاب سریع گوشی یا اسپیکر برای مقایسه:
            </span>
            <div className="flex items-center gap-1 p-1 bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] rounded-xl">
              {[
                { id: 'phones-tablets' as PickerGroup, label: 'گوشی و تبلت' },
                { id: 'speakers-audio' as PickerGroup, label: 'اسپیکر و صوتی' },
                { id: 'all' as PickerGroup, label: 'همه' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPickerGroup(tab.id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                    pickerGroup === tab.id
                      ? 'bg-white dark:bg-[#15181F] text-[#111318] dark:text-[#F4F3EF] shadow-xs'
                      : 'text-[#6E7785] hover:text-[#111318] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {pickerOptions.map((product) => {
              const selected = items.some((i) => i.id === product.id);
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onToggleCompare(product)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-xs'
                      : 'bg-[#F7F6F2] dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] text-[#111318] dark:text-[#F4F3EF] hover:border-[#2563EB]/60'
                  }`}
                >
                  {selected ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" />
                  )}
                  <span className="max-w-[200px] truncate">{product.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Content */}
        <div className="flex-1 overflow-auto p-5">
          {items.length === 0 ? (
            <div className="py-14 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
                <GitCompareArrows className="w-8 h-8" />
              </div>
              <h3 className="text-base font-extrabold text-[#0F172A] dark:text-white">
                هنوز محصولی برای مقایسه انتخاب نکرده‌اید
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                از نوار بالای همین پنجره حداقل دو گوشی موبایل یا اسپیکر را انتخاب کنید تا جدول کامل مشخصات فنی آن‌ها کنار هم نمایش داده شود.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.length === 1 && (
                <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-xs text-[#1E40AF] dark:text-blue-300 font-semibold">
                  یک محصول دیگر از نوار بالا انتخاب کنید تا مقایسه دوتایی یا چندتایی فعال شود.
                </div>
              )}

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[640px] border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 align-top">
                      <th className="w-40 sm:w-48 p-4 text-right font-extrabold text-[#0F172A] dark:text-white bg-slate-50 dark:bg-slate-900 sticky right-0 z-10 border-l border-slate-200 dark:border-slate-800">
                        مشخصات فنی
                      </th>
                      {items.map((product) => {
                        const isBestPrice =
                          lowestPrice !== null && product.price === lowestPrice;
                        const defaultVariant =
                          product.variants[0] ?? 'نسخه استاندارد';

                        return (
                          <th
                            key={product.id}
                            className="p-4 text-right font-normal min-w-[210px] border-l last:border-l-0 border-slate-200 dark:border-slate-800"
                          >
                            <div data-fly-card className="space-y-3">
                              <div data-fly-cover className="relative aspect-square w-full rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900">
                                <ProductVisual
                                  kind={product.visualKind}
                                  imageUrl={product.imageUrl}
                                  title={product.title}
                                  brand={product.brand}
                                />
                                <button
                                  type="button"
                                  onClick={() => onToggleCompare(product)}
                                  aria-label={`حذف ${product.title} از مقایسه`}
                                  className="absolute top-2 left-2 w-7 h-7 rounded-lg bg-white/95 dark:bg-slate-900/90 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-colors"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                  <span dir="ltr" className="font-bold text-slate-700 dark:text-slate-200">
                                    {product.brand}
                                  </span>
                                  <span>·</span>
                                  <span>{product.subcategory}</span>
                                </div>
                                <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-white leading-snug mt-1 line-clamp-2 min-h-[38px]">
                                  {product.title}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                                    {formatToman(product.price)}
                                  </span>
                                  {isBestPrice && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#1E6B52]/12 text-[#1E6B52] dark:text-[#5FB596]">
                                      به‌صرفه‌ترین
                                    </span>
                                  )}
                                </div>
                                {product.originalPrice && (
                                  <div className="text-[11px] text-[#6E7785] line-through tabular-nums">
                                    {formatToman(product.originalPrice)}
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={(e) => onAddToCart(product, defaultVariant, e.currentTarget)}
                                className="w-full h-9 px-3 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>افزودن به سبد</span>
                              </button>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#262B36]">
                    {specRows.map((row) => (
                      <tr
                        key={row.label}
                        className={
                          row.isDiff && items.length >= 2
                            ? 'bg-[#2563EB]/5 dark:bg-[#2563EB]/10'
                            : 'bg-white dark:bg-[#15181F]'
                        }
                      >
                        <td className="p-3.5 font-bold text-xs text-[#111318] dark:text-[#F4F3EF] bg-[#F7F6F2] dark:bg-[#0D0F12] sticky right-0 z-10 border-l border-[#E5E1D8] dark:border-[#262B36] align-top">
                          {row.label}
                        </td>
                        {row.values.map((val, idx) => (
                          <td
                            key={`${row.label}-${items[idx].id}`}
                            className="p-3.5 text-xs text-[#6E7785] dark:text-[#9CA3AF] leading-relaxed border-l last:border-l-0 border-[#E5E1D8] dark:border-[#262B36] align-top"
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
