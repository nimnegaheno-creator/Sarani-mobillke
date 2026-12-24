import React, { useMemo, useRef, useState } from 'react';
import {
  Disc3,
  Play,
  Plus,
  Sparkles,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { Product } from '../data/storeData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { buildProductImagePrompt } from '../utils/imagePrompts';
import { usePointerGlow } from '../utils/usePointerGlow';
import { ProductVisual } from './ProductVisual';
import { ImageQuickActions } from './ImageQuickActions';
import { EditableText } from './InlineTextEditor';
import { EditableIcon } from './MediaImportContext';

type SpeakerClubFilter = 'all' | 'portable' | 'desktop' | 'soundbar' | 'partybox';

interface SpeakerClubSectionProps {
  products: Product[];
  customImages: Record<string, string>;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant: string, sourceEl?: HTMLElement | null) => void;
  onImportImage: (key: string, label: string, maxDimension?: number) => void;
  onCopyName: (text: string) => void;
  onResetImage: (key: string, label: string) => void;
  onViewAllSpeakers: () => void;
}

const CLUB_TABS: { id: SpeakerClubFilter; label: string; hint: string }[] = [
  { id: 'all', label: 'همه مدل‌ها', hint: 'کلکسیون کامل اسپیکر' },
  { id: 'portable', label: 'جیبی و پرتابل', hint: 'بوم‌باکس و بلوتوثی' },
  { id: 'desktop', label: 'رومیزی و فانتزی', hint: 'مینی اسپیکر و دکوراتیو' },
  { id: 'soundbar', label: 'ساندبار خانگی', hint: 'مناسب تلویزیون و میز کار' },
  { id: 'partybox', label: 'پارتی‌باکس ایستاده', hint: 'دوباند و چرخ‌دار جشن' },
];

function classifySpeaker(p: Product): SpeakerClubFilter {
  const hay = `${p.subcategory} ${p.title} ${p.englishTitle}`.toLowerCase();
  if (hay.includes('پارتی') || hay.includes('partybox') || p.visualKind === 'partybox') {
    return 'partybox';
  }
  if (hay.includes('ساندبار') || hay.includes('soundbar')) {
    return 'soundbar';
  }
  if (
    hay.includes('رومیزی') ||
    hay.includes('دکوراتیو') ||
    hay.includes('مینی') ||
    hay.includes('کلاسیک') ||
    p.visualKind === 'retro-gramophone' ||
    p.visualKind === 'retro-vehicle'
  ) {
    return 'desktop';
  }
  return 'portable';
}

export const SpeakerClubSection: React.FC<SpeakerClubSectionProps> = ({
  products,
  customImages,
  onQuickView,
  onAddToCart,
  onImportImage,
  onCopyName,
  onResetImage,
  onViewAllSpeakers,
}) => {
  const [activeFilter, setActiveFilter] = useState<SpeakerClubFilter>('all');
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [customVideoName, setCustomVideoName] = useState<string>('');
  const videoInputRef = useRef<HTMLInputElement>(null);
  const pointerGlow = usePointerGlow<HTMLElement>();

  const speakerProducts = useMemo(
    () => products.filter((p) => p.categoryId === 'speakers-audio'),
    [products]
  );

  const filteredSpeakers = useMemo(() => {
    if (activeFilter === 'all') return speakerProducts.slice(0, 4);
    const list = speakerProducts.filter((p) => classifySpeaker(p) === activeFilter);
    return list.slice(0, 4);
  }, [speakerProducts, activeFilter]);

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (customVideoUrl) {
      URL.revokeObjectURL(customVideoUrl);
    }
    const url = URL.createObjectURL(file);
    setCustomVideoUrl(url);
    setCustomVideoName(file.name);
    setDemoModalOpen(true);
  };

  if (speakerProducts.length === 0) return null;

  return (
    <section id="speaker-club-section" className="py-6 sm:py-12">
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
        <div className="rounded-2xl sm:rounded-3xl bg-[#0D0F12] border border-[#262B36] p-5 sm:p-8 text-[#F4F3EF] space-y-5 sm:space-y-6 overflow-hidden relative shadow-[0_8px_30px_-20px_rgba(0,0,0,0.65)]">
          {/* Header */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#2563EB]/20 border border-[#2563EB]/40 text-blue-400 flex items-center justify-center shrink-0">
                <EditableIcon iconKey="icon-speaker-club" label="آیکون باشگاه اسپیکر">
                  <Volume2 className="w-5 h-5" strokeWidth={1.75} />
                </EditableIcon>
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-base sm:text-xl font-extrabold text-[#F4F3EF] tracking-tight">
                    <EditableText
                      id="speakerClub.title"
                      defaultValue="باشگاه اسپیکر پاناتل"
                      tone="light"
                      label="عنوان باشگاه اسپیکر"
                    />
                  </h2>
                  <span className="text-xs font-medium text-[#6E7785] tabular-nums">
                    ({toPersianDigits(speakerProducts.length)} مدل)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  <EditableText
                    id="speakerClub.subtitle"
                    defaultValue="فیلتر دقیق بر اساس نوع اسپیکر (جیبی، رومیزی، ساندبار، پارتی‌باکس) همراه با بخش ویدیوی ۱۵ ثانیه‌ای تست صدا و رقص نور"
                    multiline
                    tone="light"
                    label="توضیح باشگاه اسپیکر"
                  />
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="h-9.5 px-4 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>ویدیوی تست صدا (۱۵ ثانیه)</span>
              </button>
              <button
                type="button"
                onClick={onViewAllSpeakers}
                className="h-9.5 px-4 rounded-xl bg-[#15181F] hover:bg-[#1E222B] border border-[#262B36] text-[#F4F3EF] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                همه اسپیکرها
              </button>
            </div>
          </div>

          {/* 4 Precise Category Filter Tabs */}
          <div className="relative z-10 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {CLUB_TABS.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] border-[#2563EB] text-white'
                      : 'bg-[#15181F] border-[#262B36] text-slate-200 hover:border-[#2563EB]/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Filtered Speaker Cards (horizontal swipe row on mobile, 2/4-col grid on tablet/desktop) */}
          {filteredSpeakers.length > 0 ? (
            <div className="relative z-10 flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0">
              {filteredSpeakers.map((item) => {
                const defaultVariant = item.variants[0] ?? 'نسخه استاندارد';
                return (
                  <article
                    key={item.id}
                    data-fly-card
                    onClick={() => onQuickView(item)}
                    onPointerMove={pointerGlow.onPointerMove}
                    onPointerLeave={pointerGlow.onPointerLeave}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onQuickView(item);
                      }
                    }}
                    className="group card-float-lift-dark card-spotlight card-spotlight-amber cursor-pointer w-[68vw] max-w-[235px] sm:w-auto sm:max-w-none shrink-0 snap-start rounded-xl sm:rounded-2xl bg-[#15181F] hover:bg-[#1B1F28] border border-[#262B36] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div data-fly-cover className="relative aspect-square w-full overflow-hidden bg-white dark:bg-[#15181F]">
                        <ProductVisual
                          kind={item.visualKind}
                          imageUrl={item.imageUrl}
                          title={item.title}
                          brand={item.brand}
                        />
                        <ImageQuickActions
                          copyText={item.englishTitle || item.title}
                          promptText={buildProductImagePrompt(item)}
                          itemLabel={item.title}
                          onImport={() => onImportImage(item.id, item.title, 1000)}
                          onCopied={onCopyName}
                          hasCustomImage={Boolean(customImages[item.id])}
                          onReset={() => onResetImage(item.id, item.title)}
                          positionClass="bottom-1.5 left-1.5 sm:bottom-2 sm:left-2"
                          specKind="product"
                        />
                      </div>

                      <div className="p-3 sm:p-4 pb-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-1 text-[11px] text-[#6E7785] font-medium">
                          <span className="truncate">{item.subcategory}</span>
                          <span dir="ltr" className="shrink-0">
                            {item.brand}
                          </span>
                        </div>
                        <h3 className="text-[13px] sm:text-sm font-bold text-[#F4F3EF] leading-snug line-clamp-2 min-h-[38px] sm:min-h-[42px]">
                          {item.title}
                        </h3>
                      </div>
                    </div>

                    <div className="px-3 pb-3 pt-2 sm:px-4 sm:pb-4 flex items-center justify-between gap-2">
                      <div className="text-[13px] sm:text-sm font-extrabold text-[#F4F3EF] tabular-nums truncate">
                        {formatToman(item.price)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToCart(item, defaultVariant, e.currentTarget);
                        }}
                        aria-label={`افزودن ${item.title} به سبد خرید`}
                        className="h-9 px-3 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>خرید</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="relative z-10 rounded-2xl bg-white/5 border border-dashed border-white/15 p-6 text-center space-y-2">
              <p className="text-xs sm:text-sm font-bold text-slate-200">
                مدلی با این زیرشاخه در حال حاضر نمایش داده نمی‌شود
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="text-xs font-bold text-amber-300 hover:text-amber-200 underline"
              >
                نمایش همه اسپیکرهای فروشگاه
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 15-Second Sound & Light Test Video Modal */}
      {demoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="ویدیوی ۱۵ ثانیه‌ای تست صدا و رقص نور اسپیکر"
        >
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setDemoModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#15181F] border border-[#262B36] text-[#F4F3EF] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#262B36] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Disc3 className="w-5 h-5 text-[#EAB308]" />
                <div>
                  <h3 className="text-sm font-extrabold">
                    تست صدا و رقص نور اسپیکر (۱۵ ثانیه)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    پیش‌نمایش ضبط‌شده در فضای فروشگاه موبایل سارانی (پاناتل)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                aria-label="بستن"
                className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {customVideoUrl ? (
                <div className="space-y-2">
                  <video
                    src={customVideoUrl}
                    controls
                    autoPlay
                    className="w-full rounded-2xl bg-black max-h-[340px]"
                  />
                  <div className="text-[11px] text-slate-400 truncate">
                    فایل فعال: {customVideoName}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-br from-slate-800/90 to-blue-950/80 border border-slate-700 p-8 text-center space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    جایگاه ویدیوی واقعی تست صدا و نورپردازی
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
                    می‌توانید همین حالا یک ویدیوی کوتاه ۱۵ ثانیه‌ای (MP4 یا WebM) از تست بیس و رقص نور اسپیکر در داخل فروشگاه انتخاب و پیش‌نمایش کنید.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="flex-1 h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>{customVideoUrl ? 'جایگزینی ویدیو' : 'انتخاب ویدیوی تست صدا'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(false)}
                  className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 transition-colors"
                >
                  بستن
                </button>
              </div>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleVideoFileChange}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
