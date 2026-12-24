import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  Download,
  ImagePlus,
  Link2,
  RotateCcw,
  Ruler,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES, Product } from '../data/storeData';
import { REPAIR_SERVICES } from '../data/repairData';
import { BANNER_IMAGE_SLOTS } from '../utils/imageStorage';
import { CustomBannerSlide, resolveBannerSlideImage } from '../utils/bannerSlides';
import {
  MEDIA_SPECS,
  MOBILE_ACTION_BANNER_SLOTS,
  MediaKind,
  STATIC_ICON_SLOTS,
} from '../utils/mediaSpecs';
import {
  buildBannerImagePrompt,
  buildIconImagePrompt,
  buildProductImagePrompt,
  copyTextToClipboard,
} from '../utils/imagePrompts';
import { toPersianDigits } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';
import { EnglishTitleCopy } from './EnglishTitleCopy';
import { CategoryIcon, getCategoryIconStorageKey } from './CategoryIcon';

type ManagerTab = 'all' | 'banners' | 'icons' | 'phones-audio' | 'accessories' | 'edited';

interface UnifiedBannerRow {
  key: string;
  title: string;
  subtitle: string;
  defaultSrc: string;
  specKind: MediaKind;
}

interface UnifiedIconRow {
  key: string;
  label: string;
  groupLabel: string;
  specKind: 'icon' | 'logo';
  previewNode: React.ReactNode;
}

interface ImageManagerModalProps {
  isOpen: boolean;
  products: Product[];
  bannerSlides?: CustomBannerSlide[];
  customImages: Record<string, string>;
  onClose: () => void;
  onImportFile: (key: string, label: string, maxDimension?: number) => void;
  onSetImageUrl: (key: string, url: string, label: string) => void;
  onResetImage: (key: string, label: string) => void;
  onResetAll: () => void;
  onCopyEnglishTitle?: (englishTitle: string) => void;
  onOpenStoreManagement?: () => void;
  onExportBackup?: () => void;
  onRestoreBackupFile?: (file: File) => void;
}

export const ImageManagerModal: React.FC<ImageManagerModalProps> = ({
  isOpen,
  products,
  bannerSlides = [],
  customImages,
  onClose,
  onImportFile,
  onSetImageUrl,
  onResetImage,
  onResetAll,
  onCopyEnglishTitle,
  onOpenStoreManagement,
  onExportBackup,
  onRestoreBackupFile,
}) => {
  const [activeTab, setActiveTab] = useState<ManagerTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [urlEditorKey, setUrlEditorKey] = useState<string | null>(null);
  const [urlInputValue, setUrlInputValue] = useState('');
  const [copiedPromptKey, setCopiedPromptKey] = useState<string | null>(null);
  const copiedPromptTimerRef = useRef<number | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (copiedPromptTimerRef.current !== null) {
        window.clearTimeout(copiedPromptTimerRef.current);
      }
    };
  }, []);

  const handleCopyPrompt = async (key: string, label: string, prompt: string) => {
    const ok = await copyTextToClipboard(prompt);
    if (!ok) return;
    setCopiedPromptKey(key);
    if (copiedPromptTimerRef.current !== null) {
      window.clearTimeout(copiedPromptTimerRef.current);
    }
    copiedPromptTimerRef.current = window.setTimeout(() => setCopiedPromptKey(null), 1800);
    onCopyEnglishTitle?.(`پرامپت ${label}`);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setUrlEditorKey(null);
      setUrlInputValue('');
    }
  }, [isOpen]);

  const customCount = Object.keys(customImages).length;

  const allBannerRows = useMemo<UnifiedBannerRow[]>(() => {
    const slideRows: UnifiedBannerRow[] = bannerSlides.map((s, idx) => ({
      key: `banner-slide-${s.id}`,
      title: `اسلاید ${toPersianDigits(idx + 1)}: ${s.title}`,
      subtitle: s.subtitle || 'اسلاید بنر اصلی بالای صفحه',
      defaultSrc: resolveBannerSlideImage(s.imageSource),
      specKind: 'sliderBanner',
    }));

    const mobileRows: UnifiedBannerRow[] = MOBILE_ACTION_BANNER_SLOTS.map((m) => ({
      key: m.key,
      title: m.title,
      subtitle: m.subtitle,
      defaultSrc: m.defaultSrc,
      specKind: m.specKind,
    }));

    const showroomRows: UnifiedBannerRow[] = BANNER_IMAGE_SLOTS.filter(
      (b) => b.key === 'showroom-ground' || b.key === 'showroom-floor2'
    ).map((b) => ({
      key: b.key,
      title: b.title,
      subtitle: b.subtitle,
      defaultSrc: b.defaultSrc,
      specKind: 'showroom',
    }));

    return [...slideRows, ...mobileRows, ...showroomRows];
  }, [bannerSlides]);

  const allIconRows = useMemo<UnifiedIconRow[]>(() => {
    const statics: UnifiedIconRow[] = STATIC_ICON_SLOTS.map((item) => ({
      key: item.key,
      label: item.label,
      groupLabel: item.groupLabel,
      specKind: item.specKind,
      previewNode: (
        <span className="text-[10px] font-extrabold text-[#2563EB] dark:text-blue-400">
          {item.specKind === 'logo' ? 'P' : '★'}
        </span>
      ),
    }));

    const catRows: UnifiedIconRow[] = CATEGORIES.map((cat) => ({
      key: getCategoryIconStorageKey(cat.iconName),
      label: `آیکون دسته: ${cat.shortTitle}`,
      groupLabel: 'دسته‌بندی‌ها',
      specKind: 'icon',
      previewNode: <CategoryIcon name={cat.iconName} className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />,
    }));

    const repairRows: UnifiedIconRow[] = REPAIR_SERVICES.map((svc) => ({
      key: `icon-repair-service-${svc.id}`,
      label: `آیکون تعمیر: ${svc.title}`,
      groupLabel: 'تعمیرات موبایل',
      specKind: 'icon',
      previewNode: (
        <span className="text-[10px] font-bold text-[#2563EB] dark:text-blue-400">
          تعمیر
        </span>
      ),
    }));

    return [...statics, ...catRows, ...repairRows];
  }, []);

  const filteredBanners = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'banners' && activeTab !== 'edited') {
      return [];
    }
    const q = searchQuery.trim().toLowerCase();
    return allBannerRows.filter((slot) => {
      if (activeTab === 'edited' && !customImages[slot.key]) return false;
      if (!q) return true;
      return (
        slot.title.toLowerCase().includes(q) ||
        slot.subtitle.toLowerCase().includes(q)
      );
    });
  }, [activeTab, searchQuery, allBannerRows, customImages]);

  const filteredIcons = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'icons' && activeTab !== 'edited') {
      return [];
    }
    const q = searchQuery.trim().toLowerCase();
    return allIconRows.filter((icon) => {
      if (activeTab === 'edited' && !customImages[icon.key]) return false;
      if (!q) return true;
      return (
        icon.label.toLowerCase().includes(q) ||
        icon.groupLabel.toLowerCase().includes(q)
      );
    });
  }, [activeTab, searchQuery, allIconRows, customImages]);

  const filteredProducts = useMemo(() => {
    if (activeTab === 'banners' || activeTab === 'icons') return [];
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (activeTab === 'edited' && !customImages[p.id]) return false;
      const isDigitalOrAudio =
        p.categoryId === 'phones-tablets' ||
        p.categoryId === 'speakers-audio' ||
        p.categoryId === 'headphones-handsfree' ||
        p.categoryId === 'smartwatch-straps';

      if (activeTab === 'phones-audio' && !isDigitalOrAudio) {
        return false;
      }
      if (activeTab === 'accessories' && isDigitalOrAudio) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.englishTitle.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q)
      );
    });
  }, [activeTab, searchQuery, products, customImages]);

  if (!isOpen) return null;

  const openUrlEditor = (key: string, currentUrl?: string) => {
    if (urlEditorKey === key) {
      setUrlEditorKey(null);
      setUrlInputValue('');
      return;
    }
    setUrlEditorKey(key);
    setUrlInputValue(
      currentUrl && !currentUrl.startsWith('data:') ? currentUrl : ''
    );
  };

  const handleSaveUrl = (e: React.FormEvent, key: string, label: string) => {
    e.preventDefault();
    const trimmed = urlInputValue.trim();
    if (!trimmed) return;
    onSetImageUrl(key, trimmed, label);
    setUrlEditorKey(null);
    setUrlInputValue('');
  };

  const tabs: { id: ManagerTab; label: string }[] = [
    { id: 'all', label: 'همه موارد' },
    { id: 'banners', label: `بنرها و اسلایدها (${toPersianDigits(allBannerRows.length)})` },
    { id: 'icons', label: `آیکون‌ها و لوگو (${toPersianDigits(allIconRows.length)})` },
    { id: 'phones-audio', label: 'گوشی و صوتی' },
    { id: 'accessories', label: 'قاب و جانبی' },
    { id: 'edited', label: `تغییریافته (${toPersianDigits(customCount)})` },
  ];

  const totalVisible =
    filteredBanners.length + filteredIcons.length + filteredProducts.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-manager-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
              <ImagePlus className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="image-manager-title"
                className="text-base font-extrabold text-[#0F172A] dark:text-white"
              >
                مدیریت تصاویر، آیکون‌ها و راهنمای ابعاد
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                ایمپورت همه تصاویر، محصولات و آیکون‌ها با نمایش بهترین ابعاد و مقیاس (ذخیره محلی در مرورگر)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenStoreManagement && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenStoreManagement();
                }}
                className="h-9 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#0F172A] hover:text-white dark:hover:bg-[#2563EB] text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">آمار و نمودار فروش</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن مدیریت تصاویر"
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Recommended Dimensions Reference Bar */}
        <div className="px-6 py-2.5 bg-blue-50/70 dark:bg-blue-950/30 border-b border-blue-200/60 dark:border-blue-900/50 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-700 dark:text-slate-200">
          <span className="font-extrabold text-[#2563EB] dark:text-blue-400 inline-flex items-center gap-1">
            <Ruler className="w-3.5 h-3.5" />
            <span>راهنمای بهترین ابعاد:</span>
          </span>
          <span>اسلایدر: <b dir="ltr">{MEDIA_SPECS.sliderBanner.short}</b></span>
          <span>بنر موبایل: <b dir="ltr">{MEDIA_SPECS.mobileBanner.short}</b></span>
          <span>محصول: <b dir="ltr">{MEDIA_SPECS.product.short}</b></span>
          <span>شوروم: <b dir="ltr">{MEDIA_SPECS.showroom.short}</b></span>
          <span>آیکون: <b dir="ltr">{MEDIA_SPECS.icon.short}</b></span>
          <span>لوگو: <b dir="ltr">{MEDIA_SPECS.logo.short}</b></span>
        </div>

        {/* Search + Tabs */}
        <div className="px-6 py-3.5 bg-slate-50/70 dark:bg-slate-950/60 border-b border-slate-200/70 dark:border-slate-800 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی بنر، آیکون، نام فارسی یا انگلیسی محصول..."
              className="w-full h-10 pr-10 pl-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="پاک کردن جستجو"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Media Grid */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {totalVisible === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {activeTab === 'edited'
                  ? 'هنوز تصویری یا آیکونی را شخصی‌سازی نکرده‌اید'
                  : 'موردی با این جستجو یافت نشد'}
              </p>
              <p className="text-xs text-slate-400">
                از دکمه «ایمپورت» روی هر محصول، بنر یا آیکون استفاده کنید.
              </p>
            </div>
          ) : (
            <>
              {/* Banners Section */}
              {filteredBanners.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                    بنرها، اسلایدها و تصاویر فروشگاه ({toPersianDigits(filteredBanners.length)})
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {filteredBanners.map((slot) => {
                      const activeSrc = customImages[slot.key] ?? slot.defaultSrc;
                      const isCustom = Boolean(customImages[slot.key]);
                      const isEditingUrl = urlEditorKey === slot.key;
                      const spec = MEDIA_SPECS[slot.specKind];

                      return (
                        <div
                          key={slot.key}
                          className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-24 h-14 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 shrink-0">
                                <img
                                  src={activeSrc}
                                  alt={slot.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                                    {slot.title}
                                  </span>
                                  {isCustom && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 text-[10px] font-bold">
                                      <Sparkles className="w-3 h-3" />
                                      سفارشی
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                  {slot.subtitle}
                                </p>
                                <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2563EB] dark:text-sky-300">
                                  <Ruler className="w-3 h-3 shrink-0" />
                                  <span dir="ltr">{spec.recommendedPx} · {spec.aspectRatio}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyPrompt(
                                    slot.key,
                                    slot.title,
                                    buildBannerImagePrompt({
                                      key: slot.key,
                                      title: slot.title,
                                      specKind: slot.specKind,
                                    })
                                  )
                                }
                                title="کپی پرامپت کامل هماهنگ با ابعاد و پالت رنگی سایت"
                                className={`h-8 px-2.5 rounded-xl border text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                                  copiedPromptKey === slot.key
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white hover:border-indigo-600'
                                }`}
                              >
                                {copiedPromptKey === slot.key ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  <Sparkles className="w-3.5 h-3.5" />
                                )}
                                <span>{copiedPromptKey === slot.key ? 'کپی شد' : 'کپی پرامپت'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onImportFile(slot.key, slot.title, spec.maxDimension)}
                                className="h-8 px-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-[11px] font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                              >
                                <ImagePlus className="w-3.5 h-3.5" />
                                <span>ایمپورت عکس</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openUrlEditor(slot.key, customImages[slot.key])}
                                title="وارد کردن لینک تصویر"
                                className={`h-8 px-2.5 rounded-xl border text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                                  isEditingUrl
                                    ? 'bg-[#0F172A] dark:bg-slate-700 text-white border-transparent'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#2563EB]'
                                }`}
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                <span>لینک</span>
                              </button>
                              {isCustom && (
                                <button
                                  type="button"
                                  onClick={() => onResetImage(slot.key, slot.title)}
                                  title="بازنشانی به تصویر پیش‌فرض"
                                  aria-label={`بازنشانی ${slot.title}`}
                                  className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-500 hover:text-rose-500 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {isEditingUrl && (
                            <form
                              onSubmit={(e) => handleSaveUrl(e, slot.key, slot.title)}
                              className="flex items-center gap-2 pt-1"
                            >
                              <input
                                type="url"
                                required
                                dir="ltr"
                                value={urlInputValue}
                                onChange={(e) => setUrlInputValue(e.target.value)}
                                placeholder="https://example.com/banner.jpg"
                                className="flex-1 h-8 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs text-[#0F172A] dark:text-slate-100 focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 shrink-0"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>ثبت</span>
                              </button>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Icons Section */}
              {filteredIcons.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                    آیکون‌ها و لوگو ({toPersianDigits(filteredIcons.length)} مورد · قابل جایگزینی با PNG یا SVG)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredIcons.map((icon) => {
                      const customSrc = customImages[icon.key];
                      const isCustom = Boolean(customSrc);
                      const spec = MEDIA_SPECS[icon.specKind];
                      return (
                        <div
                          key={icon.key}
                          className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                              {customSrc ? (
                                <img
                                  src={customSrc}
                                  alt={icon.label}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                icon.previewNode
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#0F172A] dark:text-white truncate">
                                {icon.label}
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                <span>{icon.groupLabel}</span>
                                <span>·</span>
                                <span dir="ltr" className="font-bold text-violet-600 dark:text-violet-300">
                                  {spec.short}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyPrompt(
                                  icon.key,
                                  icon.label,
                                  buildIconImagePrompt({
                                    label: icon.label,
                                    specKind: icon.specKind,
                                  })
                                )
                              }
                              title="کپی پرامپت طراحی آیکون/لوگو"
                              aria-label={`کپی پرامپت ${icon.label}`}
                              className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                                copiedPromptKey === icon.key
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white'
                              }`}
                            >
                              {copiedPromptKey === icon.key ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onImportFile(icon.key, icon.label, spec.maxDimension)}
                              className="h-8 px-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <ImagePlus className="w-3.5 h-3.5" />
                              <span>ایمپورت</span>
                            </button>
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => onResetImage(icon.key, icon.label)}
                                title="بازگردانی آیکون پیش‌فرض"
                                className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-500 hover:text-rose-500 text-slate-500 flex items-center justify-center cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Products Section */}
              {filteredProducts.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                    تصاویر محصولات ({toPersianDigits(filteredProducts.length)} کالا · بهترین ابعاد: {MEDIA_SPECS.product.recommendedPx})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredProducts.map((product) => {
                      const activeImage = customImages[product.id] ?? product.imageUrl;
                      const isCustom = Boolean(customImages[product.id]);
                      const isEditingUrl = urlEditorKey === product.id;

                      return (
                        <div
                          key={product.id}
                          className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                              <ProductVisual
                                kind={product.visualKind}
                                imageUrl={activeImage}
                                title={product.title}
                                brand={product.brand}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  dir="ltr"
                                  className="text-[10px] font-bold text-slate-400"
                                >
                                  {product.brand}
                                </span>
                                <span dir="ltr" className="text-[9px] font-bold text-[#2563EB] dark:text-sky-300 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded">
                                  {MEDIA_SPECS.product.short}
                                </span>
                                {isCustom && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                    تغییریافته
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-bold text-[#0F172A] dark:text-white line-clamp-1 mt-0.5">
                                {product.title}
                              </div>
                              <EnglishTitleCopy
                                englishTitle={product.englishTitle}
                                onCopied={onCopyEnglishTitle}
                                variant="manager"
                                showCopyLabel
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyPrompt(
                                  product.id,
                                  product.title,
                                  buildProductImagePrompt(product)
                                )
                              }
                              title="کپی پرامپت کامل 1:1 این محصول برای تصویرساز"
                              className={`h-8 px-2.5 rounded-xl border text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                                copiedPromptKey === product.id
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white hover:border-indigo-600'
                              }`}
                            >
                              {copiedPromptKey === product.id ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedPromptKey === product.id ? 'کپی شد' : 'کپی پرامپت'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onImportFile(product.id, product.title, MEDIA_SPECS.product.maxDimension)
                              }
                              className="h-8 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-[#2563EB] hover:text-white border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] text-[11px] font-bold text-[#0F172A] dark:text-slate-100 transition-colors flex items-center gap-1.5 flex-1 justify-center cursor-pointer whitespace-nowrap"
                            >
                              <ImagePlus className="w-3.5 h-3.5" />
                              <span>ایمپورت عکس</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openUrlEditor(product.id, customImages[product.id])}
                              title="لینک تصویر"
                              className={`h-8 px-2.5 rounded-xl border text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                                isEditingUrl
                                  ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white border-transparent'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#2563EB]'
                              }`}
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              <span>لینک</span>
                            </button>
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => onResetImage(product.id, product.title)}
                                title="بازنشانی تصویر به حالت پیش‌فرض"
                                aria-label={`بازنشانی تصویر ${product.title}`}
                                className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-500 hover:text-rose-500 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {isEditingUrl && (
                            <form
                              onSubmit={(e) => handleSaveUrl(e, product.id, product.title)}
                              className="flex items-center gap-2 pt-0.5"
                            >
                              <input
                                type="url"
                                required
                                dir="ltr"
                                value={urlInputValue}
                                onChange={(e) => setUrlInputValue(e.target.value)}
                                placeholder="https://example.com/product.jpg"
                                className="flex-1 h-8 px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs text-[#0F172A] dark:text-slate-100 focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 shrink-0"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>ثبت</span>
                              </button>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              شخصی‌سازی‌شده:{' '}
              <span className="font-extrabold text-[#0F172A] dark:text-white">
                {toPersianDigits(customCount)}
              </span>
            </div>

            {(onExportBackup || onRestoreBackupFile) && (
              <div className="flex items-center gap-1.5">
                {onExportBackup && (
                  <button
                    type="button"
                    onClick={onExportBackup}
                    className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>خروجی پشتیبان (JSON)</span>
                  </button>
                )}
                {onRestoreBackupFile && (
                  <>
                    <input
                      ref={backupInputRef}
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) onRestoreBackupFile(file);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => backupInputRef.current?.click()}
                      className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-[#2563EB] dark:text-blue-400 border border-blue-200 dark:border-blue-900/60 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>بازیابی پشتیبان</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {customCount > 0 && (
              <button
                type="button"
                onClick={onResetAll}
                className="h-9 px-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-500 hover:text-white text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>بازنشانی همه</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-5 rounded-xl bg-[#0F172A] dark:bg-[#2563EB] hover:opacity-95 text-white text-xs font-bold transition-opacity cursor-pointer"
            >
              تایید و بستن
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
