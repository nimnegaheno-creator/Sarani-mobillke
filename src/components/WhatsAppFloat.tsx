import React, { useState } from 'react';
import { ExternalLink, MessageCircle, PhoneCall, X } from 'lucide-react';
import { StoreSettings, buildWhatsAppUrl } from '../utils/storeSettings';

interface WhatsAppFloatProps {
  settings: StoreSettings;
  onOpenAbout: () => void;
  liftForTray?: boolean;
}

const QUICK_TOPICS = [
  {
    id: 'buy',
    label: 'مشاوره خرید گوشی و اسپیکر',
    message: 'سلام، برای مشاوره خرید گوشی / اسپیکر از موبایل سارانی (پاناتل) پیام می‌دهم.',
  },
  {
    id: 'case',
    label: 'استعلام موجودی قاب و لوازم جانبی',
    message: 'سلام، می‌خواستم موجودی و قیمت قاب / گلس / شارژر مورد نظرم را بپرسم.',
  },
  {
    id: 'repair',
    label: 'مشاوره و پیگیری تعمیرات موبایل',
    message: 'سلام، درباره هزینه یا وضعیت تعمیر موبایل سوال داشتم.',
  },
  {
    id: 'used',
    label: 'استعلام گوشی‌های کارکرده تست‌شده',
    message: 'سلام، درباره موجودی و شرایط گوشی‌های کارکرده در حد نو سوال دارم.',
  },
];

export const WhatsAppFloat: React.FC<WhatsAppFloatProps> = ({
  settings,
  onOpenAbout,
  liftForTray = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const defaultUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `سلام، از وب‌سایت ${settings.storeName} برای مشاوره سریع پیام می‌دهم.`
  );

  return (
    <div
      className="no-print hidden sm:flex fixed right-5 bottom-5 z-40 flex-col items-start gap-2.5 transition-all duration-200"
    >
      {isOpen && (
        <div
          role="dialog"
          aria-label="مشاوره سریع واتساپ"
          className="w-[calc(100vw-2rem)] max-w-[310px] sm:w-[320px] rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-2xl overflow-hidden"
        >
          <div className="px-4 py-3 bg-[#1E6B52] text-white flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold">
                مشاوره سریع {settings.storeName}
              </div>
              <div className="text-[11px] text-white/80 mt-0.5 tabular-nums">
                {settings.workingHours}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="بستن پنجره مشاوره واتساپ"
              className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2">
            <div className="text-[13px] leading-relaxed font-semibold text-[#111318] dark:text-[#F4F3EF]/90">
              موضوع پیام خود را انتخاب کنید تا مستقیم در واتساپ باز شود:
            </div>

            {QUICK_TOPICS.map((topic) => {
              const url = buildWhatsAppUrl(settings.whatsappNumber, topic.message);
              return url ? (
                <a
                  key={topic.id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] hover:bg-[#1E6B52]/10 dark:hover:bg-[#1E6B52]/20 border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#1E6B52]/45 text-xs font-bold text-[#111318] dark:text-[#F4F3EF] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="truncate">{topic.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#1E6B52] dark:text-[#5FB596] shrink-0" />
                </a>
              ) : null;
            })}

            <div className="pt-2 border-t border-[#EFECE5] dark:border-[#262B36] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenAbout();
                }}
                className="flex-1 h-9 px-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] hover:bg-[#EFE6D5] dark:hover:bg-[#1E222B] text-xs font-bold text-[#111318] dark:text-[#F4F3EF] flex items-center justify-center gap-1.5 transition-colors border border-[#E5E1D8] dark:border-[#262B36]"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                <span>فرم تماس / تلفن</span>
              </button>

              {defaultUrl && (
                <a
                  href={defaultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3.5 rounded-xl bg-[#1E6B52] hover:bg-[#175541] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>گفتگو</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="مشاوره سریع و ارتباط در واتساپ"
        className="w-10 h-10 sm:w-auto sm:h-10 sm:pl-3.5 sm:pr-3 rounded-full bg-[#1E6B52] hover:bg-[#175541] text-white shadow-lg shadow-[#0D0F12]/25 border border-white/15 flex items-center justify-center gap-1.5 transition-all hover:-translate-y-0.5 active:scale-95"
      >
        <MessageCircle className="w-4.5 h-4.5 shrink-0" />
        <span className="text-xs font-extrabold whitespace-nowrap hidden sm:inline">
          مشاوره واتساپ
        </span>
      </button>
    </div>
  );
};
