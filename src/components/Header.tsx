import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  Heart,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Search,
  ShoppingBag,
  Sun,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { CATEGORIES, CatalogFilterCategory, CategoryId } from '../data/storeData';
import { toPersianDigits } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { EditableIcon } from './MediaImportContext';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  cartBumpKey?: number;
  wishlistCount: number;
  isDark: boolean;
  onToggleDark: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenTracking: () => void;
  onSelectCategory: (catId: CatalogFilterCategory, subcategory?: string) => void;
  onScrollToUsed: () => void;
  onScrollToRepair: () => void;
  onScrollToSoftware?: () => void;
  onOpenAbout: () => void;
  whatsappUrl?: string | null;
  isRepairPage?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  cartCount,
  cartBumpKey = 0,
  wishlistCount,
  isDark,
  onToggleDark,
  onOpenCart,
  onOpenWishlist,
  onOpenTracking,
  onSelectCategory,
  onScrollToUsed,
  onScrollToRepair,
  onScrollToSoftware,
  onOpenAbout,
  whatsappUrl,
  isRepairPage = false,
}) => {
  const [megaOpen, setMegaOpen] = useState(false);
  const [hoveredCatId, setHoveredCatId] = useState<CategoryId>(CATEGORIES[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<CategoryId | null>(null);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleCategoryClick = (catId: CategoryId, sub?: string) => {
    onSelectCategory(catId, sub);
    setMegaOpen(false);
    setMobileMenuOpen(false);
  };

  const activeMegaCategory =
    CATEGORIES.find((c) => c.id === hoveredCatId) ?? CATEGORIES[0];

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#F7F6F2]/92 dark:bg-[#0D0F12]/92 border-b border-[#E5E1D8] dark:border-[#262B36] transition-colors">
        {/* Slim Top Utility Bar (Desktop & Tablet) */}
        <div className="hidden sm:block bg-[#EFECE5] dark:bg-[#15181F] border-b border-[#E5E1D8]/80 dark:border-[#262B36]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4 text-[11px] font-semibold text-[#6E7785] dark:text-slate-300">
            <span className="truncate">
              موبایل سارانی (PANATEL)
            </span>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={onOpenTracking}
                className="hover:text-[#111318] dark:hover:text-[#EAB308] transition-colors whitespace-nowrap cursor-pointer"
              >
                پیگیری سفارش
              </button>
              <span aria-hidden="true" className="text-[#D4B483]/60 dark:text-[#262B36]">
                |
              </span>
              <button
                type="button"
                onClick={onOpenAbout}
                className="hover:text-[#111318] dark:hover:text-[#EAB308] transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Phone className="w-3 h-3 text-[#B07D4F]" strokeWidth={1.75} />
                <span>تماس با ما</span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
            {/* Zone 1: Minimal Brand + Mobile Drawer Trigger */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="باز کردن منو"
                className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <Menu className="w-5 h-5" strokeWidth={1.6} />
              </button>

              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCategory('showcase');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
              >
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EAB308] text-[#111318] flex items-center justify-center font-extrabold text-xs shrink-0">
                  <EditableIcon
                    iconKey="icon-brand-logo"
                    label="لوگوی اصلی فروشگاه"
                    specKind="logo"
                    imgClassName="w-full h-full object-contain rounded-lg"
                    compact
                  >
                    P
                  </EditableIcon>
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-sm sm:text-[15px] font-extrabold text-[#111318] dark:text-[#F4F3EF] tracking-tight">
                    موبایل سارانی <span className="text-[#B07D4F] font-semibold">|</span>{' '}
                    <span dir="ltr" className="text-[#B07D4F] dark:text-[#D4B483] font-bold">
                      PANATEL
                    </span>
                  </span>
                </span>
              </a>
            </div>

            {/* Zone 2: Clean Typography Nav Links */}
            <nav className="hidden lg:flex items-center gap-6 shrink-0" ref={megaRef}>
              <div
                className="relative"
                onMouseEnter={() => setMegaOpen(true)}
                onMouseLeave={() => setMegaOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMegaOpen((prev) => !prev)}
                  aria-expanded={megaOpen}
                  className="flex items-center gap-1 py-2 text-[13px] font-semibold text-[#111318] dark:text-[#F4F3EF] hover:text-[#B07D4F] dark:hover:text-[#EAB308] transition-colors whitespace-nowrap"
                >
                  <span>دسته‌بندی‌ها</span>
                  <ChevronDown
                    strokeWidth={1.5}
                    className={`w-3.5 h-3.5 text-[#6E7785] transition-transform duration-200 ${
                      megaOpen ? 'rotate-180 text-[#B07D4F] dark:text-[#EAB308]' : ''
                    }`}
                  />
                </button>

                {/* Minimal Two-Pane Mega Menu */}
                {megaOpen && (
                  <div className="absolute right-0 top-full pt-2.5 w-[560px] z-50">
                    <div className="bg-white dark:bg-[#15181F] rounded-2xl border border-[#E5E1D8] dark:border-[#262B36] shadow-xl overflow-hidden grid grid-cols-12">
                      {/* Right Column: 9 Categories */}
                      <div className="col-span-6 bg-[#F7F6F2] dark:bg-[#0D0F12]/80 p-2.5 border-l border-[#E5E1D8] dark:border-[#262B36] space-y-0.5">
                        {CATEGORIES.map((cat) => {
                          const isHovered = cat.id === activeMegaCategory.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onMouseEnter={() => setHoveredCatId(cat.id)}
                              onFocus={() => setHoveredCatId(cat.id)}
                              onClick={() => handleCategoryClick(cat.id)}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-right text-xs transition-colors ${
                                isHovered
                                  ? 'bg-[#EFE6D5] dark:bg-[#222630] text-[#111318] dark:text-[#EAB308] font-bold shadow-xs'
                                  : 'text-[#6E7785] dark:text-slate-300 hover:text-[#111318] dark:hover:text-white font-medium'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 truncate">
                                <CategoryIcon
                                  name={cat.iconName}
                                  className="w-4 h-4 shrink-0"
                                  strokeWidth={1.5}
                                />
                                <span className="truncate">{cat.shortTitle}</span>
                              </span>
                              <ChevronLeft
                                className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                  isHovered ? 'opacity-100' : 'opacity-0'
                                }`}
                                strokeWidth={1.5}
                              />
                            </button>
                          );
                        })}
                      </div>

                      {/* Left Column: Active Category Subcategories */}
                      <div className="col-span-6 p-5 flex flex-col justify-between">
                        <div>
                          <div className="text-xs font-extrabold text-[#111318] dark:text-[#F4F3EF] pb-3 mb-3 border-b border-[#E5E1D8] dark:border-[#262B36]">
                            {activeMegaCategory.title}
                          </div>
                          <ul className="space-y-1.5">
                            {activeMegaCategory.subcategories.map((sub) => (
                              <li key={sub}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCategoryClick(activeMegaCategory.id, sub)
                                  }
                                  className="w-full text-right py-1.5 text-xs text-[#6E7785] dark:text-slate-300 hover:text-[#B07D4F] dark:hover:text-[#EAB308] transition-colors"
                                >
                                  {sub}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCategoryClick(activeMegaCategory.id)}
                          className="mt-4 pt-3 border-t border-[#E5E1D8] dark:border-[#262B36] flex items-center justify-between text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:text-[#2563EB] dark:hover:text-blue-300"
                        >
                          <span>مشاهده همه کالاهای این دسته</span>
                          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onScrollToUsed}
                className="py-2 text-[13px] font-medium text-[#6E7785] dark:text-slate-300 hover:text-[#111318] dark:hover:text-[#F4F3EF] transition-colors whitespace-nowrap cursor-pointer"
              >
                پکیج‌های آماده
              </button>

              <button
                type="button"
                onClick={onScrollToRepair}
                aria-current={isRepairPage ? 'page' : undefined}
                className={`h-9 px-3.5 rounded-xl border text-[12px] font-extrabold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isRepairPage
                    ? 'bg-[#EAB308] border-[#EAB308] text-[#111318]'
                    : 'bg-[#EFE6D5] hover:bg-[#EAB308] dark:bg-[#15181F] dark:hover:bg-[#EAB308] border-[#D4B483]/60 dark:border-[#262B36] text-[#111318] dark:text-[#EAB308] dark:hover:text-[#111318]'
                }`}
              >
                <Wrench className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>تعمیرگاه</span>
              </button>
            </nav>

            {/* Zone 3: Minimal Search + Stylish Dark Mode Toggle + Clean Icon Actions */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Desktop Minimal Search */}
              <div className="hidden md:flex items-center relative w-48 lg:w-56">
                <Search
                  className="w-4 h-4 text-[#6E7785] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="جستجو..."
                  aria-label="جستجوی محصولات"
                  className="w-full h-9 pr-9 pl-8 rounded-full bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] dark:focus:border-[#EAB308] text-xs text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="پاک کردن جستجو"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6E7785] hover:text-[#111318] dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              {/* Mobile Search Toggle Icon */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                aria-label="جستجو"
                aria-expanded={mobileSearchOpen}
                className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#111318] dark:text-[#F4F3EF] hover:bg-[#EFE6D5]/70 dark:hover:bg-[#15181F] transition-colors"
              >
                {mobileSearchOpen ? (
                  <X className="w-4 h-4" strokeWidth={1.6} />
                ) : (
                  <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
                )}
              </button>

              {/* Mobile Direct WhatsApp Trigger (matte jade green) */}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="مشاوره و سفارش سریع در واتساپ"
                  className="sm:hidden w-9 h-9 rounded-full bg-[#1E6B52]/12 dark:bg-[#1E6B52]/25 text-[#1E6B52] dark:text-[#6EE7B7] hover:bg-[#1E6B52] hover:text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.75} />
                </a>
              )}

              {/* Stylish Dark Mode Toggle Pill */}
              <button
                type="button"
                onClick={onToggleDark}
                aria-pressed={isDark}
                aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
                title={isDark ? 'حالت روشن' : 'حالت تاریک'}
                className="hidden sm:flex h-9 px-2.5 rounded-full border border-[#E5E1D8] dark:border-[#262B36] bg-white dark:bg-[#15181F] hover:bg-[#EFE6D5]/60 dark:hover:bg-[#1F242E] text-[#111318] dark:text-[#EAB308] transition-all duration-200 items-center gap-1.5 shrink-0"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 transition-transform duration-300 rotate-0" strokeWidth={1.75} />
                ) : (
                  <Moon className="w-4 h-4 text-[#6E7785] transition-transform duration-300" strokeWidth={1.75} />
                )}
                <span className="hidden xl:inline text-[11px] font-semibold text-[#6E7785] dark:text-slate-200">
                  {isDark ? 'روشن' : 'تاریک'}
                </span>
              </button>

              {/* Minimal Wishlist Icon Trigger */}
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label="لیست علاقه‌مندی‌ها"
                title="علاقه‌مندی‌ها"
                className="hidden sm:flex relative w-9 h-9 rounded-full hover:bg-[#EFE6D5]/70 dark:hover:bg-[#15181F] text-[#111318] dark:text-[#F4F3EF] transition-colors items-center justify-center shrink-0"
              >
                <Heart
                  className={`w-[18px] h-[18px] ${
                    wishlistCount > 0 ? 'text-[#DC2626] fill-[#DC2626]' : ''
                  }`}
                  strokeWidth={1.5}
                />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {toPersianDigits(wishlistCount)}
                  </span>
                )}
              </button>

              {/* Minimal Cart Icon Trigger */}
              <button
                id="header-cart-button"
                type="button"
                onClick={onOpenCart}
                aria-label="مشاهده سبد خرید"
                className="hidden sm:flex relative h-9 px-3 rounded-full hover:bg-[#EFE6D5]/70 dark:hover:bg-[#15181F] text-[#111318] dark:text-[#F4F3EF] transition-colors items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {cartBumpKey > 0 && (
                  <span
                    key={`ripple-${cartBumpKey}`}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border-2 border-[#EAB308] pointer-events-none animate-cart-ripple"
                  />
                )}
                <ShoppingBag
                  key={`bag-${cartBumpKey}`}
                  className={`w-[18px] h-[18px] ${
                    cartBumpKey > 0 ? 'animate-cart-bump text-[#CA8A04] dark:text-[#EAB308]' : ''
                  }`}
                  strokeWidth={1.6}
                />
                <span className="text-xs font-semibold">سبد خرید</span>
                {cartCount > 0 && (
                  <span
                    key={`badge-${cartBumpKey}`}
                    className={`min-w-[18px] h-[18px] px-1 rounded-full bg-[#EAB308] text-[#111318] text-[10px] font-extrabold flex items-center justify-center tabular-nums ${
                      cartBumpKey > 0 ? 'animate-cart-bump' : ''
                    }`}
                  >
                    {toPersianDigits(cartCount)}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Mobile Search Bar */}
          {mobileSearchOpen && (
            <div className="pb-3 md:hidden">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="جستجوی گوشی، اسپیکر، قاب یا برند..."
                  aria-label="جستجوی موبایل و لوازم جانبی"
                  className="w-full h-10 pr-10 pl-9 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-900 text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="پاک کردن عبارت جستجو"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X className="w-4 h-4" strokeWidth={1.6} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Clean Minimal Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 dark:bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[84%] max-w-xs bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col z-10 overflow-hidden">
            <div className="px-4 h-14 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="leading-tight">
                <div className="font-extrabold text-sm text-[#0F172A] dark:text-white">
                  موبایل سارانی <span dir="ltr">(PANATEL)</span>
                </div>
                <div dir="ltr" className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 text-right">
                  @mobile_panatel
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleDark}
                  aria-pressed={isDark}
                  aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
                  className="h-8 px-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-300 text-[11px] font-bold flex items-center gap-1"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5 text-slate-600" />}
                  <span className="text-slate-700 dark:text-slate-200">{isDark ? 'روشن' : 'تاریک'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="بستن منو"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 divide-y divide-slate-100 dark:divide-slate-800">
              {CATEGORIES.map((cat) => {
                const isExpanded = expandedMobileCat === cat.id;
                return (
                  <div key={cat.id} className="py-1">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(cat.id)}
                        className="flex-1 flex items-center gap-2.5 py-2.5 text-right text-xs font-semibold text-[#0F172A] dark:text-slate-100"
                      >
                        <CategoryIcon
                          name={cat.iconName}
                          className="w-4 h-4 text-slate-500 dark:text-slate-400"
                          strokeWidth={1.5}
                        />
                        <span>{cat.shortTitle}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMobileCat(isExpanded ? null : cat.id)
                        }
                        aria-label={`زیرمجموعه ${cat.title}`}
                        className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        <ChevronDown
                          strokeWidth={1.5}
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? 'rotate-180 text-[#2563EB] dark:text-blue-400' : ''
                          }`}
                        />
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="pr-6 pb-2 space-y-1">
                        {cat.subcategories.map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => handleCategoryClick(cat.id, sub)}
                            className="w-full text-right py-1 text-xs text-slate-500 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400"
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-3 mt-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onScrollToUsed();
                  }}
                  className="w-full text-right py-2.5 text-xs font-semibold text-[#B07D4F] dark:text-[#D4B483]"
                >
                  پکیج‌های آماده و پیشنهادی
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onScrollToRepair();
                  }}
                  className="w-full text-right py-2.5 text-xs font-semibold text-[#111318] dark:text-[#EAB308]"
                >
                  تعمیرگاه تخصصی موبایل
                </button>
                {onScrollToSoftware && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onScrollToSoftware();
                    }}
                    className="w-full text-right py-2.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400"
                  >
                    بازدید حضوری و تور سه‌بعدی
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenTracking();
                  }}
                  className="w-full flex items-center gap-2 text-right py-2.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400"
                >
                  <Truck className="w-4 h-4" strokeWidth={1.5} />
                  <span>پیگیری سفارش</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenWishlist();
                  }}
                  className="w-full flex items-center justify-between text-right py-2.5 text-xs font-medium text-[#111318] dark:text-slate-200"
                >
                  <span>لیست علاقه‌مندی‌ها</span>
                  {wishlistCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#DC2626]/10 text-[#DC2626] dark:text-red-400 text-[10px] font-bold tabular-nums">
                      {toPersianDigits(wishlistCount)}
                    </span>
                  )}
                </button>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-2 text-right py-2.5 text-xs font-bold text-[#1E6B52] dark:text-[#6EE7B7]"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                    <span>مشاوره و سفارش در واتساپ</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAbout();
                  }}
                  className="w-full text-right py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  تماس با ما و نشانی فروشگاه
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

