import React from 'react';
import {
  ArrowLeftRight,
  Download,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  buildWhatsAppUrl,
} from '../utils/storeSettings';
import { EditableText } from './InlineTextEditor';
import { EditableIcon } from './MediaImportContext';

interface SoftwareServicesSectionProps {
  settings?: StoreSettings;
  onOpenAbout: () => void;
}

const SOFTWARE_PACKAGES = [
  {
    id: 'apple-id',
    icon: ShieldCheck,
    title: 'ساخت و بازیابی اپل‌آیدی و iCloud',
    desc: 'ساخت اپل‌آیدی اختصاصی، تنظیم امنیت دومرحله‌ای، رفع قفل و مشکل دانلود از اپ‌استور.',
    tag: 'iOS / Apple',
    message: 'سلام، برای ساخت یا بازیابی اپل‌آیدی در طبقه دوم موبایل سارانی (پاناتل) پیام می‌دهم.',
  },
  {
    id: 'apps-games',
    icon: Download,
    title: 'نصب بازی و برنامه‌های کاربردی',
    desc: 'نصب پکیج کامل اپ‌های ایرانی و خارجی، بازی‌های سنگین و ابزارهای ضروری اپل‌استور و پلی‌استور.',
    tag: 'App Store / Play Store',
    message: 'سلام، برای نصب بازی و برنامه روی گوشی در بخش نرم‌افزار پاناتل سوال دارم.',
  },
  {
    id: 'data-transfer',
    icon: ArrowLeftRight,
    title: 'انتقال امن اطلاعات و بکاپ‌گیری',
    desc: 'انتقال مخاطبین، عکس، ویدیو و واتساپ هنگام تعویض گوشی بدون افت کیفیت و حذف دیتا.',
    tag: 'اندروید و آیفون',
    message: 'سلام، برای انتقال اطلاعات و بکاپ‌گیری گوشی در فروشگاه پاناتل هماهنگی می‌خواستم.',
  },
  {
    id: 'os-fix',
    icon: Smartphone,
    title: 'آپدیت و رفع مشکلات نرم‌افزاری',
    desc: 'رفع هنگ، ری‌استارت، باگ‌های سیستم‌عامل، تنظیمات اینترنت و بهینه‌سازی سرعت گوشی.',
    tag: 'عیب‌یابی فوری',
    message: 'سلام، مشکل نرم‌افزاری گوشی دارم و برای بررسی در طبقه دوم پاناتل پیام می‌دهم.',
  },
];

export const SoftwareServicesSection: React.FC<SoftwareServicesSectionProps> = ({
  settings = DEFAULT_STORE_SETTINGS,
  onOpenAbout,
}) => {
  return (
    <section id="software-services-section" className="py-5 sm:py-10">
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
        <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] p-4 sm:p-7 lg:p-8 space-y-4 sm:space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFECE5] dark:border-[#262B36]">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/15 border border-[#2563EB]/25 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                <EditableIcon iconKey="icon-software-header" label="آیکون خدمات نرم‌افزاری">
                  <Sparkles className="w-5 h-5" strokeWidth={1.8} />
                </EditableIcon>
              </span>
              <div className="min-w-0">
                <h2 className="text-base sm:text-xl font-extrabold text-[#111318] dark:text-[#F4F3EF] leading-snug">
                  <EditableText
                    id="software.title"
                    defaultValue="خدمات نرم‌افزاری، اپل‌استور و پلی‌استور"
                    label="تیتر خدمات نرم‌افزاری"
                  />
                </h2>
                <p className="text-xs sm:text-sm text-[#6E7785] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                  <EditableText
                    id="software.subtitle"
                    defaultValue="طبقه دوم فروشگاه موبایل سارانی (پاناتل) · انجام حضوری با حفظ کامل امنیت اطلاعات شما"
                    label="زیرتیتر خدمات نرم‌افزاری"
                  />
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFE6D5] dark:bg-[#D4B483]/15 border border-[#D4B483]/45 text-[#111318] dark:text-[#D4B483] text-xs font-bold self-start sm:self-auto shrink-0">
              <EditableText
                id="software.badge"
                defaultValue="طبقه دوم · واحد نرم‌افزار"
                label="برچسب واحد نرم‌افزار"
              />
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SOFTWARE_PACKAGES.map((pkg) => {
              const Icon = pkg.icon;
              const waUrl = buildWhatsAppUrl(settings.whatsappNumber, pkg.message);
              return (
                <div
                  key={pkg.id}
                  className="w-[78vw] max-w-[285px] shrink-0 snap-start sm:w-auto sm:max-w-none rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] p-4 flex flex-col justify-between gap-4 hover:border-[#2563EB]/45 dark:hover:border-[#2563EB]/50 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                        <EditableIcon iconKey={`icon-software-${pkg.id}`} label={`آیکون ${pkg.title}`}>
                          <Icon className="w-4.5 h-4.5" strokeWidth={1.8} />
                        </EditableIcon>
                      </span>
                      <span
                        dir="ltr"
                        className="text-xs font-semibold text-[#6E7785] dark:text-[#9CA3AF]"
                      >
                        {pkg.tag}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF] leading-snug">
                      <EditableText
                        id={`software.pkg.${pkg.id}.title`}
                        defaultValue={pkg.title}
                        label={`عنوان ${pkg.title}`}
                      />
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#6E7785] dark:text-[#9CA3AF] leading-relaxed">
                      <EditableText
                        id={`software.pkg.${pkg.id}.desc`}
                        defaultValue={pkg.desc}
                        multiline
                        label={`توضیح ${pkg.title}`}
                      />
                    </p>
                  </div>

                  {waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group h-11 px-3.5 rounded-xl bg-white dark:bg-[#15181F] hover:bg-[#1E6B52] dark:hover:bg-[#1E6B52] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#1E6B52] text-[#111318] dark:text-[#F4F3EF] hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596] group-hover:text-white transition-colors shrink-0" />
                      <span>هماهنگی در واتساپ</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenAbout}
                      className="h-11 px-3.5 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] text-[#111318] dark:text-[#F4F3EF] text-xs font-bold hover:border-[#B07D4F] transition-colors"
                    >
                      تماس با فروشگاه
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <p className="sm:hidden text-xs text-[#6E7785] text-center">
            برای مشاهده سایر خدمات به طرفین بکشید
          </p>
        </div>
      </div>
    </section>
  );
};
