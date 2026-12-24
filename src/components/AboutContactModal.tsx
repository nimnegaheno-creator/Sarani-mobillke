import React, { useEffect, useState } from 'react';
import { Clock, Instagram, MapPin, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  buildWhatsAppUrl,
} from '../utils/storeSettings';

interface AboutContactModalProps {
  isOpen: boolean;
  settings?: StoreSettings;
  onClose: () => void;
  onSubmitInquiry: (name: string) => void;
}

export const AboutContactModal: React.FC<AboutContactModalProps> = ({
  isOpen,
  settings = DEFAULT_STORE_SETTINGS,
  onClose,
  onSubmitInquiry,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitInquiry(name.trim() || 'مشتری گرامی');
    setName('');
    setPhone('');
    setMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#0D0F12]/55 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl bg-white dark:bg-[#15181F] rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#262B36] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-5 sm:p-6 border-b border-[#E5E1D8] dark:border-[#262B36] flex items-center justify-between">
          <div>
            <h2 id="about-modal-title" className="text-lg font-extrabold text-[#111318] dark:text-[#F4F3EF]">
              درباره {settings.storeName} و ارتباط با ما
            </h2>
            <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] mt-0.5">
              مشاوره خرید گوشی، استعلام موجودی قاب و لوازم جانبی اورجینال
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="p-2 rounded-xl text-[#6E7785] hover:bg-[#F7F6F2] dark:hover:bg-[#0D0F12]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#111318] dark:text-[#F4F3EF]">
            <div className="p-4 rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#111318] dark:text-[#F4F3EF]">
                <MapPin className="w-4 h-4 text-[#B07D4F] dark:text-[#D4B483]" />
                <span>نشانی فروشگاه</span>
              </div>
              <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] leading-relaxed">
                {settings.address}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#111318] dark:text-[#F4F3EF]">
                <Phone className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596]" />
                <span>تلفن پشتیبانی و فروش</span>
              </div>
              <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] tabular-nums">
                {settings.phoneLandline} · {settings.phoneMobile}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-[#6E7785]">
                <Clock className="w-3.5 h-3.5" />
                <span>{settings.workingHours}</span>
              </div>
            </div>
          </div>

          {(() => {
            const waUrl = buildWhatsAppUrl(
              settings.whatsappNumber,
              `سلام، از وب‌سایت ${settings.storeName} پیام می‌دهم.`
            );
            const cleanHandle = (settings.instagramHandle || 'mobile_panatel').replace(/^@/, '');
            const igUrl = `https://instagram.com/${cleanHandle}`;
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-2xl bg-[#1E6B52] hover:bg-[#175541] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>مشاوره فوری در واتساپ</span>
                  </a>
                )}
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="py-3 px-4 rounded-2xl bg-[#B07D4F] hover:bg-[#96683E] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <Instagram className="w-4 h-4" />
                  <span>@{cleanHandle}</span>
                </a>
                {settings.mapUrl && (
                  <a
                    href={settings.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sm:col-span-2 py-2.5 px-4 rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#2563EB] text-[#111318] dark:text-[#F4F3EF] hover:text-[#2563EB] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>مسیریابی مستقیم روی نقشه</span>
                  </a>
                )}
              </div>
            );
          })()}

          <div className="p-4 rounded-2xl bg-[#EFE6D5]/70 dark:bg-[#D4B483]/10 border border-[#D4B483]/45 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#1E6B52] dark:text-[#5FB596] shrink-0 mt-0.5" />
            <p className="text-xs text-[#111318] dark:text-[#F4F3EF]/90 leading-relaxed">
              برای استعلام موجودی، قیمت روز و شرایط کالاهای نو و کارکرده {settings.storeName} می‌توانید به‌صورت حضوری یا از طریق واتساپ و تماس تلفنی با ما در ارتباط باشید.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <h3 className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF]">
              درخواست استعلام موجودی یا مشاوره خرید
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام و نام خانوادگی"
                className="h-10 px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-sm text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="شماره تماس (مثلاً ۰۹۱۲...)"
                className="h-10 px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-sm text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none"
              />
            </div>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="نام مدل گوشی، اسپیکر یا قاب مورد نظر خود را بنویسید..."
              className="w-full p-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-sm text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none resize-none"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-sm font-extrabold transition-colors"
            >
              ارسال پیام و درخواست تماس
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
