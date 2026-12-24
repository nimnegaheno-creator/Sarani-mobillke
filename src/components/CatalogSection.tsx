import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_FILTERS,
  CATEGORIES,
  CatalogFilterCategory,
  PhoneModelFilter,
  PriceRangeFilter,
  Product,
  SortOption,
} from '../data/storeData';
import { toPersianDigits } from '../utils/formatters';
import { ProductCard } from './ProductCard';
import { EditableText } from './InlineTextEditor';

interface CatalogSectionProps {
  products: Product[];
  activeCategory: CatalogFilterCategory;
  activeSubcategory: string | null;
  activeBrand: string;
  phoneModelFilter: PhoneModelFilter;
  sortBy: SortOption;
  priceRange: PriceRangeFilter;
  onlyInStock: boolean;
  searchQuery: string;
  onCategoryChange: (catId: CatalogFilterCategory) => void;
  onSubcategoryClear: () => void;
  onBrandChange: (brand: string) => void;
  onPhoneModelFilterChange: (model: PhoneModelFilter) => void;
  onSortChange: (sort: SortOption) => void;
  onPriceRangeChange: (range: PriceRangeFilter) => void;
  onOnlyInStockChange: (val: boolean) => void;
  onResetAll: () => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant: string, sourceEl?: HTMLElement | null) => void;
  compareIds: string[];
  wishlistIds: string[];
  customImages: Record<string, string>;
  onToggleCompare: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onOpenCompareModal: () => void;
  onImportImage: (key: string, label: string, maxDimension?: number) => void;
  onCopyName: (text: string) => void;
  onResetImage: (key: string, label: string) => void;
  whatsappNumber?: string;
}

const PHONE_MODEL_OPTIONS: { id: PhoneModelFilter; label: string }[] = [
  { id: 'all', label: 'همه مدل‌ها' },
  { id: 'iphone', label: 'آیفون' },
  { id: 'samsung', label: 'سامسونگ' },
  { id: 'xiaomi', label: 'شیائومی' },
];

const PRICE_RANGE_OPTIONS: { id: PriceRangeFilter; label: string }[] = [
  { id: 'all', label: 'همه قیمت‌ها' },
  { id: 'under-2m', label: 'زیر ۲ میلیون' },
  { id: '2m-10m', label: '۲ تا ۱۰ میلیون' },
  { id: 'over-10m', label: 'بالای ۱۰ میلیون' },
];

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'default', label: 'پیشنهاد فروشگاه' },
  { id: 'bestselling', label: 'پرفروش‌ترین' },
  { id: 'price-asc', label: 'ارزان‌ترین' },
  { id: 'price-desc', label: 'گران‌ترین' },
  { id: 'discount', label: 'بیشترین تخفیف' },
];

const INITIAL_VISIBLE_COUNT_DESKTOP = 8;
const INITIAL_VISIBLE_COUNT_MOBILE = 6;

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  activeCategory,
  activeSubcategory,
  activeBrand,
  phoneModelFilter,
  sortBy,
  priceRange,
  onlyInStock,
  searchQuery,
  onCategoryChange,
  onSubcategoryClear,
  onBrandChange,
  onPhoneModelFilterChange,
  onSortChange,
  onPriceRangeChange,
  onOnlyInStockChange,
  onResetAll,
  onQuickView,
  onAddToCart,
  compareIds,
  wishlistIds,
  customImages,
  onToggleCompare,
  onToggleWishlist,
  onOpenCompareModal,
  onImportImage,
  onCopyName,
  onResetImage,
  whatsappNumber,
}) => {
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const catScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    setIsMobileViewport(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const updateCatScrollState = useCallback(() => {
    const el = catScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    // In RTL modern browsers, scrollLeft starts at 0 (right edge) and becomes negative when scrolling left
    const absScroll = Math.abs(el.scrollLeft);
    setCanScrollRight(absScroll > 4);
    setCanScrollLeft(maxScroll - absScroll > 4);
  }, []);

  useEffect(() => {
    updateCatScrollState();
    const el = catScrollRef.current;
    if (!el) return;
    const onResize = () => updateCatScrollState();
    el.addEventListener('scroll', updateCatScrollState, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      el.removeEventListener('scroll', updateCatScrollState);
      window.removeEventListener('resize', onResize);
    };
  }, [updateCatScrollState]);

  const scrollCategories = (dir: 'right' | 'left') => {
    const el = catScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -220 : 220, behavior: 'smooth' });
  };

  const activeAdvancedCount =
    (activeBrand !== 'همه' ? 1 : 0) +
    (phoneModelFilter !== 'all' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (sortBy !== 'default' ? 1 : 0);

  const hasActiveFilters =
    (activeCategory !== 'showcase' && activeCategory !== 'all') ||
    activeSubcategory !== null ||
    activeAdvancedCount > 0 ||
    searchQuery.trim().length > 0;

  const initialLimit = isMobileViewport
    ? INITIAL_VISIBLE_COUNT_MOBILE
    : INITIAL_VISIBLE_COUNT_DESKTOP;

  const visibleProducts =
    hasActiveFilters || showAllProducts
      ? products
      : products.slice(0, initialLimit);

  const hiddenCount = Math.max(0, products.length - visibleProducts.length);

  return (
    <section id="catalog-section" className="scroll-mt-20 sm:scroll-mt-24 py-6 sm:py-12">
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 space-y-4 sm:space-y-6">
        {/* Clean Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 sm:gap-2.5 min-w-0">
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#111318] dark:text-[#F4F3EF] tracking-tight truncate">
              <EditableText id="catalog.title" defaultValue="پرفروش‌ترین محصولات" label="عنوان بخش محصولات" />
            </h2>
            <span className="text-xs sm:text-sm font-semibold text-[#6E7785] dark:text-slate-400 tabular-nums shrink-0">
              ({toPersianDigits(products.length)})
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCompareModal}
              className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#2563EB] dark:hover:border-blue-400 text-xs font-bold text-[#111318] dark:text-[#F4F3EF] transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-[0_1px_2px_rgba(17,19,24,0.03)] cursor-pointer"
            >
              <GitCompareArrows className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563EB] dark:text-blue-400" strokeWidth={1.75} />
              <span>مقایسه</span>
              <span className="hidden sm:inline">گوشی و اسپیکر</span>
              {compareIds.length > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-md bg-[#2563EB] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {toPersianDigits(compareIds.length)}
                </span>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetAll}
                aria-label="بازنشانی فیلترها و نمایش همه"
                className="h-9 sm:h-10 px-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#B07D4F] text-xs font-semibold text-[#6E7785] dark:text-slate-300 transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">نمایش همه</span>
              </button>
            )}
          </div>
        </div>

        {/* Unified Minimal Filter Bar */}
        <div className="bg-transparent sm:bg-white sm:dark:bg-[#15181F] rounded-none sm:rounded-2xl border-0 sm:border sm:border-[#E5E1D8] sm:dark:border-[#262B36] sm:shadow-[0_1px_3px_rgba(17,19,24,0.04)] p-0 sm:p-4 space-y-3 transition-colors">
          {/* Categories Row (scrolls smoothly with arrows & edge fades) + Fixed Filter Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative flex-1 min-w-0 flex items-center">
              {/* Right Edge Fade & Scroll Arrow (Back toward start in RTL) */}
              {canScrollRight && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 inset-y-0 w-10 bg-gradient-to-l from-[#F7F6F2] dark:from-[#0D0F12] sm:from-white sm:dark:from-[#15181F] to-transparent z-10"
                  />
                  <button
                    type="button"
                    onClick={() => scrollCategories('right')}
                    aria-label="اسکرول دسته‌ها به راست"
                    className="hidden sm:flex absolute right-0.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] shadow-xs text-[#111318] dark:text-slate-200 hover:text-[#B07D4F] items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <div
                ref={catScrollRef}
                className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5 w-full scroll-smooth"
              >
                <button
                  type="button"
                  onClick={() => onCategoryChange('showcase')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    activeCategory === 'showcase'
                      ? 'bg-[#EAB308] text-[#111318]'
                      : 'text-[#6E7785] dark:text-slate-300 hover:bg-[#EFE6D5]/70 dark:hover:bg-[#1F242E] hover:text-[#111318] dark:hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>ویترین</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCategoryChange('all')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === 'all'
                      ? 'bg-[#EAB308] text-[#111318]'
                      : 'text-[#6E7785] dark:text-slate-300 hover:bg-[#EFE6D5]/70 dark:hover:bg-[#1F242E] hover:text-[#111318] dark:hover:text-white'
                  }`}
                >
                  همه
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onCategoryChange(cat.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeCategory === cat.id
                        ? cat.id === 'cases-protectors' || cat.id === 'chargers-cables'
                          ? 'bg-[#B07D4F] text-white'
                          : cat.id === 'speakers-audio' || cat.id === 'pc-gaming' || cat.id === 'cooling-gadgets'
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#EAB308] text-[#111318]'
                        : 'text-[#6E7785] dark:text-slate-300 hover:bg-[#EFE6D5]/70 dark:hover:bg-[#1F242E] hover:text-[#111318] dark:hover:text-white'
                    }`}
                  >
                    {cat.shortTitle}
                  </button>
                ))}
              </div>

              {/* Left Edge Fade & Scroll Arrow (Forward in RTL) */}
              {canScrollLeft && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 inset-y-0 w-10 bg-gradient-to-r from-[#F7F6F2] dark:from-[#0D0F12] sm:from-white sm:dark:from-[#15181F] to-transparent z-10"
                  />
                  <button
                    type="button"
                    onClick={() => scrollCategories('left')}
                    aria-label="اسکرول دسته‌ها به چپ"
                    className="hidden sm:flex absolute left-0.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] shadow-xs text-[#111318] dark:text-slate-200 hover:text-[#B07D4F] items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            <div className="shrink-0 pr-2 border-r border-[#E5E1D8] dark:border-[#262B36]">
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
                aria-expanded={showAdvancedFilters}
                aria-label="تنظیمات و فیلترهای پیشرفته"
                title="فیلترهای پیشرفته"
                className={`h-9 px-3 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  showAdvancedFilters || activeAdvancedCount > 0
                    ? 'bg-[#EFE6D5] dark:bg-[#B07D4F]/25 border-[#D4B483] dark:border-[#B07D4F] text-[#111318] dark:text-[#EFE6D5]'
                    : 'bg-[#F7F6F2] dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] text-[#6E7785] dark:text-slate-300 hover:text-[#111318] dark:hover:text-white hover:border-[#B07D4F]/60'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
                <span className="hidden sm:inline">فیلتر پیشرفته</span>
                {activeAdvancedCount > 0 && (
                  <span className="min-w-4.5 h-4.5 px-1 rounded-full bg-[#EAB308] text-[#111318] text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                    {toPersianDigits(activeAdvancedCount)}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Quick Phone Brand Selector for Cases & Protectors */}
          {activeCategory === 'cases-protectors' && !showAdvancedFilters && (
            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400 flex items-center gap-1 shrink-0">
                <Smartphone className="w-3.5 h-3.5" />
                <span>انتخاب برند گوشی:</span>
              </span>
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {PHONE_MODEL_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onPhoneModelFilterChange(option.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                      phoneModelFilter === option.id
                        ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Advanced Filters */}
          {showAdvancedFilters && (
            <div className="space-y-3">
              {/* Brand & Phone-Case Compact Row */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 ml-1 shrink-0">
                    برند:
                  </span>
                  {BRAND_FILTERS.map((brand) => {
                    const isSelected = activeBrand === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        dir={brand === 'همه' ? 'rtl' : 'ltr'}
                        onClick={() => onBrandChange(brand)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                        }`}
                      >
                        {brand}
                      </button>
                    );
                  })}
                </div>

                {/* Compact Phone Model Selector for Cases & Lens Protectors */}
                <div className="flex items-center gap-2 shrink-0 overflow-x-auto no-scrollbar">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 shrink-0">
                    <Smartphone className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                    <span>قاب و لنز گوشی:</span>
                  </span>
                  <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    {PHONE_MODEL_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onPhoneModelFilterChange(option.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                          phoneModelFilter === option.id
                            ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Price Range, Stock Toggle & Sort Row */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Price Range Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 ml-1 shrink-0">
                    بازه قیمت:
                  </span>
                  {PRICE_RANGE_OPTIONS.map((range) => {
                    const active = priceRange === range.id;
                    return (
                      <button
                        key={range.id}
                        type="button"
                        onClick={() => onPriceRangeChange(range.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                        }`}
                      >
                        {range.label}
                      </button>
                    );
                  })}
                </div>

                {/* In-Stock Switch + Sort Select */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={onlyInStock}
                      onChange={(e) => onOnlyInStockChange(e.target.checked)}
                      className="sr-only peer"
                    />
                    <span className="w-8 h-4.5 rounded-full bg-[#E5E1D8] dark:bg-[#262B36] peer-checked:bg-[#2563EB] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:right-0.5 after:w-3.5 after:h-3.5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:-translate-x-3.5" />
                    <span className="text-[11px] whitespace-nowrap">فقط کالاهای موجود</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <select
                      value={sortBy}
                      onChange={(e) => onSortChange(e.target.value as SortOption)}
                      aria-label="مرتب‌سازی محصولات"
                      className="h-8 pr-2.5 pl-6 rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-900 text-[11px] font-bold text-[#0F172A] dark:text-slate-100 focus:outline-none cursor-pointer"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          مرتب‌سازی: {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSubcategory && (
            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 pt-1">
              <span>زیرمجموعه:</span>
              <span className="font-bold text-[#2563EB] dark:text-blue-400">{activeSubcategory}</span>
              <button
                type="button"
                onClick={onSubcategoryClear}
                className="text-slate-700 dark:text-slate-200 hover:text-[#0F172A] dark:hover:text-white underline font-semibold"
              >
                حذف
              </button>
            </div>
          )}
        </div>
        {/* Product Grid */}
        {visibleProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isCompared={compareIds.includes(product.id)}
                  isWishlisted={wishlistIds.includes(product.id)}
                  hasCustomImage={Boolean(customImages[product.id])}
                  onQuickView={onQuickView}
                  onAddToCart={onAddToCart}
                  onToggleCompare={onToggleCompare}
                  onToggleWishlist={onToggleWishlist}
                  onImportImage={onImportImage}
                  onCopyName={onCopyName}
                  onResetImage={onResetImage}
                  whatsappNumber={whatsappNumber}
                />
              ))}
            </div>

            {hiddenCount > 0 && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllProducts(true)}
                  className="px-6 py-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#B07D4F] dark:hover:border-[#EAB308] text-xs sm:text-sm font-bold text-[#111318] dark:text-[#F4F3EF] transition-colors flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <span>
                    مشاهده سایر محصولات ({toPersianDigits(hiddenCount)} کالای دیگر)
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#B07D4F] dark:text-[#EAB308]" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] p-10 text-center space-y-3">
            <p className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF]">
              محصولی با این فیلتر یافت نشد
            </p>
            <button
              type="button"
              onClick={onResetAll}
              className="px-5 py-2.5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors cursor-pointer"
            >
              نمایش همه محصولات
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

