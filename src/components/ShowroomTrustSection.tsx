import React, { useState } from 'react';
import {
  Building2,
  Compass,
  Headphones,
  Instagram,
  Link2,
  MapPin,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { BANNER_IMAGE_SLOTS } from '../utils/imageStorage';
import { DEFAULT_STORE_SETTINGS, StoreSettings } from '../utils/storeSettings';
import { buildBannerImagePrompt } from '../utils/imagePrompts';
import { ImageQuickActions } from './ImageQuickActions';
import { EditableText } from './InlineTextEditor';

const TOUR_URL_STORAGE_KEY = 'panatel_tour_embed_url_v1';

interface ShowroomTrustSectionProps {
  customImages: Record<string, string>;
  settings?: StoreSettings;
  onImportImage: (key: string, label: string, maxDimension?: number) => void;
  onCopyName: (text: string) => void;
  onResetImage: (key: string, label: string) => void;
  onOpenAbout: () => void;
}

const TRUST_PILLARS = [
  {
    id: 'warranty',
    title: 'گارانتی معتبر',
    desc: 'اصالت تضمین‌شده و ضمانت پاسخ‌گوی فروشگاه',
    icon: ShieldCheck,
    iconClass: 'text-[#60A5FA]',
    boxClass: 'bg-[#1D4ED8]/15 border-[#1D4ED8]/30',
  },
  {
    id: 'shipping',
    title: 'تست و ارسال مطمئن',
    desc: 'تست کامل پیش از بسته‌بندی و ارسال سریع',
    icon: Truck,
    iconClass: 'text-[#6EE7B7]',
    boxClass: 'bg-[#1E6B52]/18 border-[#1E6B52]/35',
  },
  {
    id: 'physical',
    title: 'فروشگاه حضوری واقعی',
    desc: 'طبقه همکف فروش، طبقه دوم خدمات تخصصی',
    icon: Building2,
    iconClass: 'text-[#EAB308]',
    boxClass: 'bg-[#EAB308]/14 border-[#EAB308]/30',
  },
  {
    id: 'consult',
    title: 'مشاوره تخصصی',
    desc: 'راهنمایی صادقانه متناسب با بودجه و نیاز شما',
    icon: Headphones,
    iconClass: 'text-[#D4B483]',
    boxClass: 'bg-[#B07D4F]/18 border-[#B07D4F]/35',
  },
];

export const ShowroomTrustSection: React.FC<ShowroomTrustSectionProps> = ({
  customImages,
  settings = DEFAULT_STORE_SETTINGS,
  onImportImage,
  onCopyName,
  onResetImage,
  onOpenAbout,
}) => {
  const groundSlot = BANNER_IMAGE_SLOTS.find((s) => s.key === 'showroom-ground')!;
  const floor2Slot = BANNER_IMAGE_SLOTS.find((s) => s.key === 'showroom-floor2')!;

  const groundSrc = customImages[groundSlot.key] ?? groundSlot.defaultSrc;
  const floor2Src = customImages[floor2Slot.key] ?? floor2Slot.defaultSrc;

  const [tourUrl, setTourUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(TOUR_URL_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [showUrlEditor, setShowUrlEditor] = useState(false);
  const [draftUrl, setDraftUrl] = useState(tourUrl);

  const cleanHandle = (settings.instagramHandle || 'mobile_panatel').replace(/^@/, '');
  const instagramUrl = `https://instagram.com/${cleanHandle}`;

  const isSafeEmbedUrl = (url: string) =>
    /^https:\/\/[a-zA-Z0-9.-]+/.test(url.trim());

  const handleSaveTourUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftUrl.trim();
    if (!cleaned || isSafeEmbedUrl(cleaned)) {
      setTourUrl(cleaned);
      try {
        if (cleaned) localStorage.setItem(TOUR_URL_STORAGE_KEY, cleaned);
        else localStorage.removeItem(TOUR_URL_STORAGE_KEY);
      } catch {
        // Ignore storage write error
      }
      setShowUrlEditor(false);
    }
  };

  return (
    <section
      id="showroom-trust-section"
      className="scroll-mt-20 py-10 sm:py-16 bg-[#0D0F12] text-[#F4F3EF]"
    >
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 space-y-7 sm:space-y-9">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold text-[#D4B483] flex items-center gap-2">
              <Building2 className="w-4 h-4" strokeWidth={1.85} />
              <EditableText
                id="showroom.eyebrow"
                defaultValue="بازدید واقعی از فروشگاه"
                tone="light"
                label="برچسب بالای معرفی فروشگاه"
              />
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              <EditableText
                id="showroom.title"
                defaultValue={`اعتماد به یک فروشگاه واقعی؛ ${settings.storeName}`}
                tone="light"
                label="تیتر معرفی فضای حضوری"
              />
            </h2>
            <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
              <EditableText
                id="showroom.subtitle"
                defaultValue="هر کالایی که آنلاین سفارش می‌دهید از ویترین و انبار واقعی مجموعه دوطبقه ما تامین و پیش از ارسال بررسی می‌شود."
                tone="light"
                multiline
                label="توضیح معرفی فضای حضوری"
              />
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="h-10 px-4 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Instagram className="w-4 h-4" strokeWidth={1.9} />
              <span>@{cleanHandle}</span>
            </a>
            {settings.mapUrl ? (
              <a
                href={settings.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-xl bg-[#15181F] border border-[#262B36] hover:border-[#B07D4F] text-[#F4F3EF] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <MapPin className="w-4 h-4 text-[#D4B483]" strokeWidth={1.75} />
                <span>مسیریابی روی نقشه</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenAbout}
                className="h-10 px-4 rounded-xl bg-[#15181F] border border-[#262B36] hover:border-[#B07D4F] text-[#F4F3EF] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#D4B483]" strokeWidth={1.75} />
                <span>نشانی و ساعات کاری</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Concise Advantages */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.id}
                className="rounded-2xl bg-[#15181F] border border-[#262B36] p-4 flex flex-col gap-2.5"
              >
                <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${pillar.boxClass}`}>
                  <Icon className={`w-5 h-5 ${pillar.iconClass}`} strokeWidth={1.9} />
                </span>
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-[11.5px] sm:text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 360° Virtual Tour Ready Iframe Frame */}
        <div
          id="store-3d-tour"
          className="rounded-2xl sm:rounded-3xl bg-[#15181F] border border-[#262B36] overflow-hidden"
        >
          <div className="px-4 sm:px-6 py-3.5 border-b border-[#262B36] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-white">
              <Compass className="w-4 h-4 text-[#EAB308]" strokeWidth={2} />
              <span>تور مجازی سه‌بعدی ۳۶۰ درجه فروشگاه</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraftUrl(tourUrl);
                setShowUrlEditor((prev) => !prev);
              }}
              className="text-xs font-bold text-[#D4B483] hover:text-[#EAB308] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{tourUrl ? 'تغییر لینک تور ۳۶۰°' : 'افزودن لینک iframe تور ۳۶۰°'}</span>
            </button>
          </div>

          {showUrlEditor && (
            <form
              onSubmit={handleSaveTourUrl}
              className="px-4 sm:px-6 py-3 bg-[#0D0F12] border-b border-[#262B36] flex flex-col sm:flex-row gap-2"
            >
              <input
                type="url"
                dir="ltr"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                placeholder="https://my.matterport.com/show/?m=... یا لینک Kuula"
                className="flex-1 h-10 px-3 rounded-xl bg-[#15181F] border border-[#262B36] focus:border-[#EAB308] text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors shrink-0 cursor-pointer"
              >
                ذخیره و نمایش
              </button>
            </form>
          )}

          {tourUrl && isSafeEmbedUrl(tourUrl) ? (
            <div className="relative w-full aspect-[16/9] max-h-[480px] bg-[#0D0F12]">
              <iframe
                src={tourUrl}
                title="تور سه‌بعدی ۳۶۰ درجه فروشگاه موبایل سارانی (پاناتل)"
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : (
            <div className="relative w-full aspect-[16/9] max-h-[380px] overflow-hidden flex items-center justify-center">
              <img
                src={groundSrc}
                alt="پیش‌نمایش فضای داخلی فروشگاه موبایل سارانی برای تور سه‌بعدی"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="relative z-10 text-center px-6 py-8 max-w-md space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EAB308]/18 border border-[#EAB308]/40 text-[#EAB308] flex items-center justify-center">
                  <Compass className="w-7 h-7" strokeWidth={1.75} />
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-white">
                  کادر آماده برای قرار دادن تور سه‌بعدی ۳۶۰ درجه
                </h3>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  لینک iframe تور مجازی فروشگاه (Matterport، Kuula یا نمای ۳۶۰° نقشه) را از دکمه بالا ثبت کنید تا مشتریان داخل سالن و طبقه دوم را بچرخند.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDraftUrl(tourUrl);
                    setShowUrlEditor(true);
                  }}
                  className="h-10 px-5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors cursor-pointer"
                >
                  ثبت لینک تور مجازی
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Real Two-Floor Showroom Photography */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div className="group relative rounded-2xl overflow-hidden bg-[#15181F] aspect-[16/10] border border-[#262B36]">
            <img
              src={groundSrc}
              alt="فضای داخلی طبقه همکف موبایل سارانی (پاناتل)"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F12]/90 via-[#0D0F12]/25 to-transparent pointer-events-none" />
            <ImageQuickActions
              copyText="PANATEL Ground Floor Showroom Speaker Wall"
              promptText={buildBannerImagePrompt({
                key: groundSlot.key,
                title: groundSlot.title,
                specKind: 'showroom',
              })}
              itemLabel={groundSlot.title}
              onImport={() => onImportImage(groundSlot.key, groundSlot.title, 1600)}
              onCopied={onCopyName}
              hasCustomImage={Boolean(customImages[groundSlot.key])}
              onReset={() => onResetImage(groundSlot.key, groundSlot.title)}
              positionClass="top-3 left-3"
              specKind="showroom"
            />
            <div className="absolute bottom-4 right-4 left-4 text-white space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EAB308] text-[#111318] text-[11px] font-extrabold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>طبقه همکف · فروش و ویترین</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold">
                کابینت اسپیکر و پارتی‌باکس، قاب و گوشی‌های روز
              </h3>
            </div>
          </div>

          <div className="group relative rounded-2xl overflow-hidden bg-[#15181F] aspect-[16/10] border border-[#262B36]">
            <img
              src={floor2Src}
              alt="طبقه دوم مرکز تعمیرات و خدمات نرم‌افزاری پاناتل"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F12]/90 via-[#0D0F12]/25 to-transparent pointer-events-none" />
            <ImageQuickActions
              copyText="PANATEL Floor 2 Mobile Repair & Software Center"
              promptText={buildBannerImagePrompt({
                key: floor2Slot.key,
                title: floor2Slot.title,
                specKind: 'showroom',
              })}
              itemLabel={floor2Slot.title}
              onImport={() => onImportImage(floor2Slot.key, floor2Slot.title, 1600)}
              onCopied={onCopyName}
              hasCustomImage={Boolean(customImages[floor2Slot.key])}
              onReset={() => onResetImage(floor2Slot.key, floor2Slot.title)}
              positionClass="top-3 left-3"
              specKind="showroom"
            />
            <div className="absolute bottom-4 right-4 left-4 text-white space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFE6D5] text-[#111318] text-[11px] font-extrabold">
                <Wrench className="w-3.5 h-3.5" />
                <span>طبقه دوم · تعمیرات تخصصی</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold">
                کارگاه مجهز سخت‌افزار، نرم‌افزار و فضای انتظار
              </h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
