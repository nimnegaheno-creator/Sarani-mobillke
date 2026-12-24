import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { Product } from '../data/storeData';
import {
  BANNER_TARGET_OPTIONS,
  BannerSlideTarget,
  CustomBannerSlide,
  buildDefaultBannerSlides,
  resolveBannerSlideImage,
} from '../utils/bannerSlides';
import { BUNDLED_IMAGE_PRESETS } from '../utils/bundledAssets';
import { optimizeImageFile } from '../utils/imageStorage';
import { toPersianDigits } from '../utils/formatters';

interface BannerSlidesManagerPanelProps {
  slides: CustomBannerSlide[];
  products: Product[];
  customImages?: Record<string, string>;
  onChangeSlides: (nextSlides: CustomBannerSlide[]) => void;
  onNotify?: (message: string) => void;
}

const EMPTY_DRAFT: Omit<CustomBannerSlide, 'id'> = {
  kind: 'promo',
  enabled: true,
  title: '',
  subtitle: '',
  badgeText: 'پیشنهاد ویژه',
  ctaLabel: 'مشاهده محصولات',
  secondaryCtaLabel: '',
  target: 'catalog',
  secondaryTarget: 'discounts',
  targetProductId: undefined,
  imageSource: 'heroFlagship',
  showBrandRow: false,
  subtitleLine2: '',
};

export const BannerSlidesManagerPanel: React.FC<BannerSlidesManagerPanelProps> = ({
  slides,
  products,
  customImages = {},
  onChangeSlides,
  onNotify,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState<Omit<CustomBannerSlide, 'id'>>(EMPTY_DRAFT);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setDraft({ ...EMPTY_DRAFT });
  };

  const openEdit = (slide: CustomBannerSlide) => {
    setIsCreating(false);
    setEditingId(slide.id);
    setDraft({
      kind: slide.kind,
      enabled: slide.enabled,
      title: slide.title,
      subtitle: slide.subtitle,
      badgeText: slide.badgeText,
      ctaLabel: slide.ctaLabel,
      secondaryCtaLabel: slide.secondaryCtaLabel ?? '',
      target: slide.target,
      secondaryTarget: slide.secondaryTarget ?? 'discounts',
      targetProductId: slide.targetProductId,
      imageSource: customImages[`banner-slide-${slide.id}`] ?? slide.imageSource,
      showBrandRow: Boolean(slide.showBrandRow),
      subtitleLine2: slide.subtitleLine2 ?? '',
    });
  };

  const cancelEditor = () => {
    setIsCreating(false);
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draft.title.trim();
    if (!cleanTitle) {
      onNotify?.('عنوان اسلاید نمی‌تواند خالی باشد');
      return;
    }

    const normalized: Omit<CustomBannerSlide, 'id'> = {
      ...draft,
      title: cleanTitle,
      subtitle: draft.subtitle.trim(),
      badgeText: draft.badgeText.trim(),
      ctaLabel: draft.ctaLabel.trim() || 'مشاهده',
      secondaryCtaLabel: draft.secondaryCtaLabel?.trim() || undefined,
      subtitleLine2: draft.subtitleLine2?.trim() || undefined,
      targetProductId:
        draft.target === 'product'
          ? draft.targetProductId || products[0]?.id
          : undefined,
    };

    if (isCreating) {
      const next: CustomBannerSlide[] = [
        ...slides,
        { id: `slide-custom-${Date.now()}`, ...normalized },
      ];
      onChangeSlides(next);
      onNotify?.('اسلاید جدید به بنر بالای صفحه اضافه شد');
    } else if (editingId) {
      const next = slides.map((s) =>
        s.id === editingId ? { ...s, ...normalized } : s
      );
      onChangeSlides(next);
      onNotify?.('تغییرات اسلاید ذخیره شد');
    }
    cancelEditor();
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= slides.length) return;
    const copy = [...slides];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    onChangeSlides(copy);
  };

  const handleToggleEnabled = (id: string) => {
    const next = slides.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    onChangeSlides(next);
  };

  const handleDelete = (id: string) => {
    const next = slides.filter((s) => s.id !== id);
    onChangeSlides(next);
    if (editingId === id) cancelEditor();
    onNotify?.('اسلاید حذف شد');
  };

  const handleResetDefaults = () => {
    const defaults = buildDefaultBannerSlides(products);
    onChangeSlides(defaults);
    cancelEditor();
    onNotify?.('اسلایدها به حالت پیش‌فرض فروشگاه بازگشتند');
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setIsUploading(true);
      const result = await optimizeImageFile(file, 2170);
      setDraft((prev) => ({ ...prev, imageSource: result }));
      onNotify?.('تصویر اسلاید برای سایت بهینه و آماده ذخیره شد');
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'بارگذاری یا بهینه‌سازی تصویر ناموفق بود'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectProductPreset = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setDraft((prev) => ({
      ...prev,
      targetProductId: productId,
      title: prev.title.trim() ? prev.title : prod?.title ?? '',
      subtitle: prev.subtitle.trim() ? prev.subtitle : prod?.description ?? '',
      badgeText:
        prod?.discountPercent && prod.discountPercent > 0
          ? `${prod.discountPercent}٪ تخفیف ویژه`
          : prev.badgeText || 'محصول منتخب فروشگاه',
      imageSource: prod?.imageUrl ?? prev.imageSource,
    }));
  };

  const getTargetLabel = (target: BannerSlideTarget, productId?: string) => {
    if (target === 'product' && productId) {
      const prod = products.find((p) => p.id === productId);
      if (prod) return `محصول: ${prod.title}`;
    }
    return BANNER_TARGET_OPTIONS.find((o) => o.id === target)?.label ?? target;
  };

  const showForm = isCreating || Boolean(editingId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h3 className="text-base font-extrabold text-[#0F172A] dark:text-white">
            مدیریت اسلایدهای بنر بالای صفحه
          </h3>
          <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-0.5">
            افزودن، ویرایش، انتخاب تصویر، فعال/غیرفعال‌کردن و جابه‌جایی ترتیب اسلایدها (ذخیره محلی در مرورگر)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="h-9 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>بازنشانی پیش‌فرض</span>
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>اسلاید جدید</span>
          </button>
        </div>
      </div>

      {/* Editor Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
            <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
              {isCreating ? 'ساخت اسلاید جدید' : 'ویرایش اسلاید'}
            </h4>
            <button
              type="button"
              onClick={cancelEditor}
              aria-label="بستن فرم"
              className="w-7 h-7 rounded-lg bg-slate-200/70 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                نوع اسلاید
              </span>
              <select
                value={draft.kind}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    kind: e.target.value as 'brand' | 'promo',
                  }))
                }
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              >
                <option value="promo">بنر تخفیف / محصول / اطلاعیه</option>
                <option value="brand">بنر معرفی فروشگاه (همراه با نام برند)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                متن بالای تیتر / برچسب
              </span>
              <input
                type="text"
                value={draft.badgeText}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, badgeText: e.target.value }))
                }
                placeholder="مثلاً: پیشنهاد ویژه یا موبایل، اسپیکر و لوازم جانبی"
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              />
            </label>

            <label className="block space-y-1 md:col-span-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                عنوان اصلی اسلاید *
              </span>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="عنوان کوتاه و خوانا"
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-[#0F172A] dark:text-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                زیرعنوان (خط اول)
              </span>
              <input
                type="text"
                value={draft.subtitle}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, subtitle: e.target.value }))
                }
                placeholder="توضیح کوتاه زیر تیتر"
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                زیرعنوان خط دوم (اختیاری)
              </span>
              <input
                type="text"
                value={draft.subtitleLine2 ?? ''}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, subtitleLine2: e.target.value }))
                }
                placeholder="مثلاً: تعمیرات و خدمات نرم‌افزاری در طبقه دوم"
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                متن دکمه اصلی
              </span>
              <input
                type="text"
                value={draft.ctaLabel}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, ctaLabel: e.target.value }))
                }
                placeholder="مشاهده و خرید"
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                مقصد دکمه اصلی
              </span>
              <select
                value={draft.target}
                onChange={(e) => {
                  const target = e.target.value as BannerSlideTarget;
                  setDraft((prev) => ({
                    ...prev,
                    target,
                    targetProductId:
                      target === 'product'
                        ? prev.targetProductId || products[0]?.id
                        : undefined,
                  }));
                }}
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              >
                {BANNER_TARGET_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {draft.target === 'product' && (
              <label className="block space-y-1 md:col-span-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  انتخاب محصول (قیمت و درصد تخفیف واقعی به‌طور خودکار نمایش داده می‌شود)
                </span>
                <select
                  value={draft.targetProductId ?? products[0]?.id ?? ''}
                  onChange={(e) => handleSelectProductPreset(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                      {p.discountPercent ? ` (${toPersianDigits(p.discountPercent)}٪ تخفیف)` : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                متن دکمه دوم (اختیاری)
              </span>
              <input
                type="text"
                value={draft.secondaryCtaLabel ?? ''}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, secondaryCtaLabel: e.target.value }))
                }
                placeholder="مثلاً: همه تخفیف‌ها"
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                مقصد دکمه دوم
              </span>
              <select
                value={draft.secondaryTarget ?? 'discounts'}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    secondaryTarget: e.target.value as BannerSlideTarget,
                  }))
                }
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-white"
              >
                {BANNER_TARGET_OPTIONS.filter((o) => o.id !== 'product').map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Image Picker */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                تصویر پس‌زمینه‌ی اسلاید
              </span>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImage}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 hover:border-[#2563EB] text-xs font-bold text-[#0F172A] dark:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{isUploading ? 'در حال پردازش...' : 'آپلود تصویر دلخواه'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-36 h-20 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
                <img
                  src={resolveBannerSlideImage(draft.imageSource)}
                  alt="پیش‌نمایش تصویر اسلاید"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {BUNDLED_IMAGE_PRESETS.slice(0, 10).map((preset) => {
                  const selected = draft.imageSource === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      title={preset.label}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, imageSource: preset.key }))
                      }
                      className={`relative h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#2563EB] ring-1 ring-[#2563EB]'
                          : 'border-transparent hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={preset.src}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.showBrandRow)}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, showBrandRow: e.target.checked }))
                }
                className="rounded border-slate-300 text-[#2563EB]"
              />
              <span>نمایش ردیف برندها (Apple · Samsung · Huawei · Xiaomi)</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelEditor}
                className="h-9 px-3.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isCreating ? 'افزودن اسلاید' : 'ذخیره تغییرات'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Slides List */}
      <div className="space-y-2.5">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center gap-3 transition-colors ${
              slide.enabled
                ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                : 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 opacity-70'
            }`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 tabular-nums w-5 text-center shrink-0">
                {toPersianDigits(index + 1)}
              </span>

              <div className="w-28 aspect-[2170/725] rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200/60 dark:border-slate-700">
                <img
                  src={customImages[`banner-slide-${slide.id}`] ?? resolveBannerSlideImage(slide.imageSource)}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-[#0F172A] dark:text-white truncate">
                    {slide.title}
                  </span>
                  {!slide.enabled && (
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      (غیرفعال)
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                  {slide.badgeText ? `${slide.badgeText} · ` : ''}
                  {getTargetLabel(slide.target, slide.targetProductId)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => handleMove(index, -1)}
                title="انتقال به بالا"
                aria-label="انتقال اسلاید به بالا"
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-35 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={index === slides.length - 1}
                onClick={() => handleMove(index, 1)}
                title="انتقال به پایین"
                aria-label="انتقال اسلاید به پایین"
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-35 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleToggleEnabled(slide.id)}
                title={slide.enabled ? 'مخفی‌کردن اسلاید' : 'نمایش اسلاید'}
                aria-label={slide.enabled ? 'مخفی‌کردن اسلاید' : 'نمایش اسلاید'}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                {slide.enabled ? (
                  <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
              <button
                type="button"
                onClick={() => openEdit(slide)}
                title="ویرایش اسلاید"
                aria-label="ویرایش اسلاید"
                className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-[#2563EB] dark:text-blue-300 flex items-center justify-center cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(slide.id)}
                title="حذف اسلاید"
                aria-label="حذف اسلاید"
                className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {slides.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            هیچ اسلایدی ثبت نشده است. با دکمه «اسلاید جدید» یا «بازنشانی پیش‌فرض» اسلایدر را فعال کنید.
          </div>
        )}
      </div>
    </div>
  );
};
